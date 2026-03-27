const https = require('https');

const postData = JSON.stringify({
    location: "0.0, 0.0",
    citizenName: "Test Run",
    emergencyEmail: "civicsync157@gmail.com",
    emergencyName: "Self",
    replyTo: "civicsync157@gmail.com"
});

const options = {
    hostname: 'civicsync-7cu6.onrender.com',
    port: 443,
    path: '/api/sos',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const req = https.request(options, (res) => {
    let data = '';
    
    console.log(`STATUS: ${res.statusCode}`);
    
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        console.log('BODY:', data);
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

req.write(postData);
req.end();
