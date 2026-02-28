async function testProposal() {
    try {
        const response = await fetch('http://localhost:5000/api/propose', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                companyType: "Hospitality (Hotels)",
                budget: 15000,
                sustainabilityGoal: "Zero Waste and Plastic Free",
                employeeCount: 200
            })
        });
        const data = await response.json();
        console.log("Status:", response.status);
        console.log("Data:", JSON.stringify(data, null, 2));

        // Math Verification Check
        if (data.budgetUsed > 15000) {
            console.error("FAIL: Budget exceeded!");
        } else {
            console.log("PASS: Budget respected.");
        }
    } catch (e) {
        console.error("Fetch Error:", e);
    }
}
testProposal();
