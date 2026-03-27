const postData = {
    location: "0.0, 0.0",
    citizenName: "Test Run",
    emergencyEmail: "civicsync157@gmail.com",
    emergencyName: "Self",
    replyTo: "civicsync157@gmail.com"
};

try {
    const response = await fetch('https://civicsync-7cu6.onrender.com/api/sos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(postData)
    });
    const text = await response.text();
    console.log("STATUS:", response.status);
    console.log("BODY:", text);
} catch (e) {
    console.error("ERROR:", e);
}
