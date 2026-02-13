const fs = require('fs');

const BASE_URL = 'http://localhost:3000';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function run() {
    try {
        console.log('--- Step 1: Login ---');
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'user@example.com', password: 'password123' })
        });
        const loginData = await loginRes.json();
        console.log('Login Response:', loginData);
        
        if (!loginData.success || !loginData.data.loginSessionId) {
            throw new Error('Login failed');
        }
        const sessionId = loginData.data.loginSessionId;

        console.log('\n--- Step 2: Extract OTP ---');
        // Wait for server to log OTP
        await sleep(1000);
        // Read server.log
        // server.log is likely UTF-16LE due to PowerShell redirection
        const logContent = fs.readFileSync('server.log', 'utf16le');
        // Since encoding issues in PowerShell, try to find OTP near the end
        // Look for pattern: [OTP] For session <sessionId>: <otp>
        // But sessionId might be long.
        // Regex: /\[OTP\] For session ([a-f0-9]+): (\d{6})/g
        // Find the one matching our sessionId
        const otpRegex = new RegExp(`\\[OTP\\] For session ${sessionId}: (\\d{6})`);
        const match = logContent.match(otpRegex);
        
        if (!match) {
            console.error('Full Log Content (last 500 chars):', logContent.slice(-500));
            throw new Error('OTP not found in logs');
        }
        const otp = match[1];
        console.log(`Found OTP: ${otp}`);

        console.log('\n--- Step 3: Verify OTP ---');
        const verifyRes = await fetch(`${BASE_URL}/auth/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ loginSessionId: sessionId, otp: otp })
        });
        
        // standard fetch doesn't expose Set-Cookie easily in browser, but in Node's undici/fetch it might?
        // Node 22 fetch returns Headers object. 'set-cookie' might be split or combined.
        const setCookie = verifyRes.headers.get('set-cookie');
        console.log('Set-Cookie Header:', setCookie);
        
        const verifyData = await verifyRes.json();
        console.log('Verify Response:', verifyData);

        if (!verifyData.success) {
            throw new Error('OTP Verification failed');
        }

        if (!setCookie) {
            throw new Error('No Set-Cookie header received');
        }
        
        // Extract session_token
        const cookieMatch = setCookie.match(/session_token=([^;]+)/);
        if (!cookieMatch) {
            throw new Error('session_token not found in cookie');
        }
        const cookieValue = cookieMatch[1];

        console.log('\n--- Step 4: Get Token ---');
        const tokenRes = await fetch(`${BASE_URL}/auth/token`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Cookie': `session_token=${cookieValue}`
            }
        });
        const tokenData = await tokenRes.json();
        console.log('Token Response:', tokenData);

        if (!tokenData.success || !tokenData.access_token) {
            throw new Error('Token generation failed');
        }
        const accessToken = tokenData.access_token;

        console.log('\n--- Step 5: Access Protected Route ---');
        const protectedRes = await fetch(`${BASE_URL}/protected`, {
            method: 'GET',
            headers: { 
                'Authorization': `Bearer ${accessToken}`
            }
        });
        const protectedData = await protectedRes.json();
        console.log('Protected Route Response:', protectedData);

        if (protectedData.success_flag && protectedData.success_flag.includes('Access granted')) {
            console.log('\nSUCCESS: Full Authentication Flow Verified!');
        } else {
            throw new Error('Protected route verification failed');
        }

    } catch (error) {
        console.error('\nERROR:', error.message);
        if (error.cause) console.error('Cause:', error.cause);
        process.exit(1);
    }
}

run();
