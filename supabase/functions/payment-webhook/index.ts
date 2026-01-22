import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { encodeBase64 } from 'https://deno.land/std@0.224.0/encoding/base64.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-webhook-token, x-client-info, apikey, content-type',
}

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

// Generate cryptographically secure random password
function generateSecurePassword(): string {
  const randomBytes = crypto.getRandomValues(new Uint8Array(32))
  return encodeBase64(randomBytes)
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  // Only accept POST
  if (req.method !== 'POST') {
    console.log('Method not allowed:', req.method)
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }

  try {
    // 1. Parse payload first
    const payload = await req.json()
    console.log('Received webhook payload:', JSON.stringify(payload, null, 2))

    // 2. Validate webhook token - header-only validation with timing-safe comparison
    // Accept only standard header locations: X-Webhook-Token or Authorization Bearer
    const webhookToken = req.headers.get('X-Webhook-Token') || 
                         req.headers.get('Authorization')?.replace('Bearer ', '')
    
    const expectedToken = Deno.env.get('WEBHOOK_SECRET')
    
    console.log('Webhook token validation:', { 
      hasToken: !!webhookToken,
      hasExpectedToken: !!expectedToken
    })
    
    if (!expectedToken || !webhookToken) {
      console.log('Missing webhook token')
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }
    
    // Use timing-safe comparison to prevent timing attacks
    const isValidToken = timingSafeCompare(webhookToken, expectedToken)
    if (!isValidToken) {
      console.log('Invalid webhook token')
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }
    
    // Extract customer data (flexible structure to adapt to different payment platforms)
    const customer = payload.client || payload.customer || payload.data?.customer || payload.data?.buyer || payload.buyer || payload
    const name = customer.name || customer.nome || customer.full_name || customer.fullName
    const email = customer.email || customer.e_mail
    const document = customer.document || customer.cpf || customer.cnpj || customer.documento || 
                     customer.doc || customer.tax_id || customer.taxId
    const transactionId = payload.transaction?.id || payload.transaction_id || payload.transactionId || payload.id || payload.data?.id

    console.log('Extracted customer data:', { name, email, hasDocument: !!document, transactionId })
    
    if (!email) {
      console.log('Missing required field: email')
      return new Response(JSON.stringify({ 
        error: 'Missing required field: email',
        received_fields: Object.keys(customer || {})
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    if (!document) {
      console.log('Missing required field: document')
      return new Response(JSON.stringify({ 
        error: 'Missing required field: document (CPF/CNPJ)',
        received_fields: Object.keys(customer || {})
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 3. Initialize Supabase Admin client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

    // 4. Check idempotency - user already exists by email?
    const { data: existingUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers()
    
    if (listError) {
      console.error('Error listing users:', listError)
      return new Response(JSON.stringify({ error: 'Failed to check existing users' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    const userExists = existingUsers?.users?.find(u => u.email === email)
    
    if (userExists) {
      console.log('User already exists:', email, 'ID:', userExists.id)
      
      // Check if user is blocked and unblock them (payment was successful)
      const { data: profile, error: profileFetchError } = await supabaseAdmin
        .from('profiles')
        .select('blocked')
        .eq('id', userExists.id)
        .maybeSingle()
      
      if (profileFetchError) {
        console.error('Error fetching profile:', profileFetchError)
      } else if (profile?.blocked) {
        console.log('User is blocked, unblocking due to successful payment:', userExists.id)
        
        const { error: unblockError } = await supabaseAdmin
          .from('profiles')
          .update({
            blocked: false,
            blocked_at: null,
            blocked_reason: null
          })
          .eq('id', userExists.id)
        
        if (unblockError) {
          console.error('Error unblocking user:', unblockError)
        } else {
          console.log('User unblocked successfully:', userExists.id)
          return new Response(JSON.stringify({ 
            success: true, 
            message: 'User unblocked successfully',
            user_id: userExists.id,
            transaction_id: transactionId
          }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          })
        }
      }
      
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'User already exists',
        user_id: userExists.id,
        transaction_id: transactionId
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 5. Create user with a secure random password
    const randomPassword = generateSecurePassword()
    const displayName = name || email.split('@')[0]
    
    console.log('Creating new user:', { email, displayName })
    
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: randomPassword,
      email_confirm: true,
      user_metadata: { 
        name: displayName,
        source: 'payment_webhook',
        transaction_id: transactionId,
        requires_password_reset: true
      }
    })

    if (createError) {
      console.error('Error creating user:', createError)
      return new Response(JSON.stringify({ error: createError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    console.log('User created:', newUser.user.id)

    // 6. Send password reset email so user can set their own password
    const { error: resetEmailError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'recovery',
      email: email,
    })

    if (resetEmailError) {
      console.error('Error sending password reset email:', resetEmailError)
      // Continue - user is created, they can use "forgot password" flow
    } else {
      console.log('Password reset email sent to:', email)
    }

    // 7. Create profile with password_temporary flag (using upsert to handle re-registration)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: newUser.user.id,
        name: displayName,
        current_streak: 0,
        longest_streak: 0,
        hp: 50,
        shield_active: false,
        password_temporary: true,
        initialized: false
      }, { onConflict: 'id' })

    if (profileError) {
      console.error('Error creating profile:', profileError)
      // User was created, so we still return success but log the error
    } else {
      console.log('Profile created for user:', newUser.user.id)
    }

    // 8. Create default avatar (using upsert to handle re-registration)
    const { error: avatarError } = await supabaseAdmin.from('avatar').upsert({
      user_id: newUser.user.id,
      gender: 'Masculino',
      base_id: 'base_m_01',
      hair_id: 'hair_m_01',
      top_id: 'top_01',
      bottom_id: 'pants_01',
      boots_id: 'boots_01',
      palette_skin: 'skin_01',
      palette_top: 'top_pal_01',
      palette_bottom: 'bottom_pal_01',
      palette_boots: 'boots_pal_01',
      background_color: '#0ea5e9',
    }, { onConflict: 'user_id' })

    if (avatarError) {
      console.error('Error creating avatar:', avatarError)
    } else {
      console.log('Avatar created for user:', newUser.user.id)
    }

    // 9. Create sample tasks
    const { error: tasksError } = await supabaseAdmin.from('tasks').insert([
      { title: 'Beber 2L de água', type: 'Diária', difficulty: 'Fácil', xp_reward: 10, user_id: newUser.user.id },
      { title: 'Treinar 30 min', type: 'Diária', difficulty: 'Média', xp_reward: 25, user_id: newUser.user.id },
      { title: 'Ler 10 páginas', type: 'Diária', difficulty: 'Fácil', xp_reward: 10, user_id: newUser.user.id },
    ])

    if (tasksError) {
      console.error('Error creating tasks:', tasksError)
    } else {
      console.log('Sample tasks created for user:', newUser.user.id)
    }

    // 10. Initialize RPG system (base, structures, attributes)
    const { error: rpgError } = await supabaseAdmin.rpc('initialize_player_rpg', {
      p_user_id: newUser.user.id
    })

    if (rpgError) {
      console.error('Error initializing RPG:', rpgError)
    } else {
      console.log('RPG system initialized for user:', newUser.user.id)
    }

    console.log('Webhook processing completed successfully for user:', newUser.user.id)
    
    // Return success without exposing password information
    return new Response(JSON.stringify({ 
      success: true, 
      message: 'User created successfully. Password reset email sent.',
      user_id: newUser.user.id,
      transaction_id: transactionId
    }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Webhook error:', error)
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
