async function testClassify() {
    try {
        const response = await fetch('http://localhost:5000/api/classify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                productTitle: "Reusable Bamboo Coffee Cup",
                description: "A sustainable coffee cup with a silicone lid.",
                materials: ["Bamboo fiber", "Silicone"],
                targetAudience: "Commuters, students"
            })
        });
        const data = await response.json();
        console.log("Status:", response.status);
        console.log("Data:", JSON.stringify(data, null, 2));
    } catch (e) {
        console.error("Fetch Error:", e);
    }
}
testClassify();
