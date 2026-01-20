import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-token',
};

// Helper function for timing-safe token comparison using constant-time algorithm
function timingSafeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false
  }
  
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return result === 0
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Only accept POST requests
  if (req.method !== 'POST') {
    console.log('Method not allowed:', req.method);
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    // Parse the request body
    const payload = await req.json();
    console.log('Received payment declined webhook:', JSON.stringify(payload, null, 2));

    // Validate webhook token - header-only validation with timing-safe comparison
    // Accept only standard header locations: X-Webhook-Token or Authorization Bearer
    const webhookToken = req.headers.get('X-Webhook-Token') || 
                         req.headers.get('Authorization')?.replace('Bearer ', '');
    
    const expectedToken = Deno.env.get('PAYMENT_DECLINED_WEBHOOK_SECRET');
    
    console.log('Webhook token validation:', { 
      hasToken: !!webhookToken,
      hasExpectedToken: !!expectedToken
    });
    
    if (!expectedToken || !webhookToken) {
      console.error('Missing webhook token');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    // Use timing-safe comparison to prevent timing attacks
    const isValidToken = timingSafeCompare(webhookToken, expectedToken);
    if (!isValidToken) {
      console.error('Invalid webhook token');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract buyer information from payload
    // Flexible field extraction to support different payload formats
    const buyer = payload.client || payload.customer || payload.buyer || payload;
    
    const email = buyer?.email || payload?.email;
    const document = buyer?.document || buyer?.cpf || buyer?.cnpj || 
                     payload?.document || payload?.cpf || payload?.cnpj;
    const transactionId = payload?.transaction_id || payload?.transactionId || 
                          payload?.order_id || payload?.orderId || 
                          payload?.id || 'unknown';
    const reason = payload?.reason || payload?.decline_reason || 
                   payload?.status_reason || 'Compra recusada';

    console.log('Extracted buyer info:', { email, hasDocument: !!document, transactionId, reason });

    // We need at least email or document to identify the user
    if (!email && !document) {
      console.log('No email or document provided in payload');
      // Return success to avoid retries - just log the event
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Event logged but no user identifier provided',
          transaction_id: transactionId
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase Admin client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Try to find the user by email first
    let userId: string | null = null;
    let userEmail: string | null = null;

    if (email) {
      const { data: userData, error: userError } = await supabaseAdmin.auth.admin.listUsers();
      
      if (userError) {
        console.error('Error listing users:', userError);
        throw userError;
      }

      const existingUser = userData.users.find(u => u.email === email);
      if (existingUser) {
        userId = existingUser.id;
        userEmail = existingUser.email || null;
        console.log('Found user by email');
      }
    }

    // If not found by email and we have a document, we can't search auth.users by document
    // So we'll search the profiles table
    if (!userId && document) {
      console.log('User not found by email, document search not implemented for auth.users');
      // Note: If needed in the future, we could search profiles by a document field
    }

    // If user not found, log and return success
    if (!userId) {
      console.log('User not found in system for declined payment');
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Event logged - user not found in system',
          transaction_id: transactionId
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user is already blocked (idempotency)
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('blocked, blocked_at, blocked_reason')
      .eq('id', userId)
      .single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
      throw profileError;
    }

    if (profile?.blocked) {
      console.log('User already blocked');
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'User already blocked',
          transaction_id: transactionId,
          blocked_at: profile.blocked_at
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Block the user
    const blockedAt = new Date().toISOString();
    const blockedReason = `Compra recusada - Transaction: ${transactionId} - ${reason}`;

    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({
        blocked: true,
        blocked_at: blockedAt,
        blocked_reason: blockedReason
      })
      .eq('id', userId);

    if (updateError) {
      console.error('Error blocking user:', updateError);
      throw updateError;
    }

    console.log('User blocked successfully');

    // Optionally: Invalidate active sessions by signing out the user
    // This forces them to re-authenticate (which will fail due to blocked status)
    try {
      await supabaseAdmin.auth.admin.signOut(userId, 'global');
      console.log('User sessions invalidated');
    } catch (signOutError) {
      // Log but don't fail - the block is the important part
      console.warn('Could not invalidate sessions (non-critical):', signOutError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'User blocked successfully',
        transaction_id: transactionId,
        blocked_at: blockedAt
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
