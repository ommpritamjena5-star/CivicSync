const fetch = require('node-fetch');

async function testPost() {
    try {
        const res = await fetch('http://localhost:5000/api/complaints', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                citizenName: 'Test User',
                email: 'test@example.com',
                phone: '1234567890',
                location: '0, 0',
                category: 'Road/Infrastructure',
                description: 'Test description'
            })
        });
        const text = await res.text();
        console.log('Status:', res.status);
        console.log('Body:', text);
    } catch (err) {
        console.error('Fetch error:', err);
    }
}
testPost();
