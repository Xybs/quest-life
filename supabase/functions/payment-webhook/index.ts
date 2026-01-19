import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-webhook-token, x-client-info, apikey, content-type',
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
    // 1. Parse payload first (to check for token in body)
    const payload = await req.json()
    console.log('Received webhook payload:', JSON.stringify(payload, null, 2))

    // Log all headers for debugging
    const headersObj: Record<string, string> = {}
    req.headers.forEach((value, key) => {
      headersObj[key] = key.toLowerCase().includes('token') || key.toLowerCase().includes('auth') 
        ? value.substring(0, 10) + '***' 
        : value
    })
    console.log('Received headers:', JSON.stringify(headersObj, null, 2))

    // 2. Validate webhook token - check headers AND body
    const headerToken = req.headers.get('X-Webhook-Token') || 
                        req.headers.get('x-webhook-token') ||
                        req.headers.get('Authorization')?.replace('Bearer ', '') ||
                        req.headers.get('authorization')?.replace('Bearer ', '') ||
                        req.headers.get('X-Api-Key') ||
                        req.headers.get('x-api-key') ||
                        req.headers.get('Api-Key') ||
                        req.headers.get('api-key') ||
                        req.headers.get('Token') ||
                        req.headers.get('token')
    
    // Check token in body (various possible field names)
    const bodyToken = payload.token || 
                      payload.webhook_token || 
                      payload.webhookToken ||
                      payload.api_key ||
                      payload.apiKey ||
                      payload.secret ||
                      payload.access_token ||
                      payload.accessToken ||
                      payload.auth_token ||
                      payload.authToken
    
    const webhookToken = headerToken || bodyToken
    const expectedToken = Deno.env.get('WEBHOOK_SECRET')
    
    console.log('Webhook token validation:', { 
      hasHeaderToken: !!headerToken,
      hasBodyToken: !!bodyToken,
      hasExpectedToken: !!expectedToken,
      tokenPreview: webhookToken ? String(webhookToken).substring(0, 5) + '***' : null,
      bodyTokenField: bodyToken ? Object.keys(payload).find(k => payload[k] === bodyToken) : null
    })
    
    if (!expectedToken || webhookToken !== expectedToken) {
      console.log('Invalid or missing webhook token')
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

    console.log('Extracted customer data:', { name, email, document: document ? '***' : null, transactionId })
    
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

    // 5. Create user with document as temporary password
    const cleanDocument = document.toString().replace(/\D/g, '') // Remove non-digits
    const displayName = name || email.split('@')[0]
    
    console.log('Creating new user:', { email, displayName })
    
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: cleanDocument,
      email_confirm: true,
      user_metadata: { 
        name: displayName,
        source: 'payment_webhook',
        transaction_id: transactionId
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

    // 6. Create profile with password_temporary flag
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        id: newUser.user.id,
        name: displayName,
        current_streak: 0,
        longest_streak: 0,
        hp: 50,
        shield_active: false,
        password_temporary: true,
        initialized: false
      })

    if (profileError) {
      console.error('Error creating profile:', profileError)
      // User was created, so we still return success but log the error
    } else {
      console.log('Profile created for user:', newUser.user.id)
    }

    // 7. Create default avatar
    const { error: avatarError } = await supabaseAdmin.from('avatar').insert({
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
    })

    if (avatarError) {
      console.error('Error creating avatar:', avatarError)
    } else {
      console.log('Avatar created for user:', newUser.user.id)
    }

    // 8. Create sample tasks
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

    // 9. Initialize RPG system (base, structures, attributes)
    const { error: rpgError } = await supabaseAdmin.rpc('initialize_player_rpg', {
      p_user_id: newUser.user.id
    })

    if (rpgError) {
      console.error('Error initializing RPG:', rpgError)
    } else {
      console.log('RPG system initialized for user:', newUser.user.id)
    }

    console.log('Webhook processing completed successfully for user:', newUser.user.id)
    
    return new Response(JSON.stringify({ 
      success: true, 
      message: 'User created successfully',
      user_id: newUser.user.id,
      transaction_id: transactionId,
      password_info: 'Temporary password is the customer document (CPF/CNPJ). User must change on first login.'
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
