const form = document.getElementById('riskForm');
const resultsSection = document.getElementById('resultsSection');
const riskLevelBar = document.getElementById('riskLevelBar');
const riskMessage = document.getElementById('riskMessage');
const disclaimerModal = document.getElementById('disclaimerModal');
const closeModalBtn = document.getElementById('closeModalBtn');

// This is where we will store the coefficients for the logistic regression model
let modelCoefficients = {};

// We use an async function to fetch the coefficients from the data.json file
async function loadCoefficients() {
    try {
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        modelCoefficients = await response.json();
    } catch (e) {
        console.error("Could not load model coefficients from data.json:", e);
    }
}

// Load the coefficients as soon as the app starts
loadCoefficients();

closeModalBtn.addEventListener('click', () => {
    disclaimerModal.classList.remove('open');
});

// The formula for logistic regression is: $p = 1 / (1 + e^(-z))$
// Where $z = \beta_0 + \beta_1x_1 + \beta_2x_2 + ... + \beta_nx_n$
function predictRisk(age, bmi, smoker, exercise, familyHistory, cholesterol, diet) {
    const { b0, b_age, b_bmi, b_smoker, b_exercise, b_familyHistory, b_cholesterol, b_diet } = modelCoefficients;

    if (Object.keys(modelCoefficients).length === 0) {
        console.error("Model coefficients not loaded. Cannot predict risk.");
        return 0;
    }

    // Calculate the linear combination 'z'
    const z = b0 +
        (b_age * age) +
        (b_bmi * bmi) +
        (b_smoker * smoker) +
        (b_exercise * exercise) +
        (b_familyHistory * familyHistory) +
        (b_cholesterol * cholesterol) +
        (b_diet * diet);

    // Calculate the probability 'p' using the logistic function
    const probability = 1 / (1 + Math.exp(-z));

    // Return the probability as a percentage
    return probability * 100;
}

form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Retrieve all values from the form and convert them to numbers
    const age = parseFloat(document.getElementById('age').value);
    const bmi = parseFloat(document.getElementById('bmi').value);
    const smoker = parseInt(document.getElementById('smoker').value);
    const exercise = parseFloat(document.getElementById('exercise').value);
    const familyHistory = parseInt(document.getElementById('familyHistory').value);
    const cholesterol = parseFloat(document.getElementById('cholesterol').value);
    const diet = parseFloat(document.getElementById('diet').value);

    const riskScore = predictRisk(age, bmi, smoker, exercise, familyHistory, cholesterol, diet);
    const riskPercentage = Math.round(riskScore);
    let riskText;
    let barColor;

    if (riskPercentage < 30) {
        riskText = "Your predicted risk is low.";
        barColor = "#48bb78"; // green
    } else if (riskPercentage < 60) {
        riskText = "Your predicted risk is moderate.";
        barColor = "#ecc94b"; // yellow
    } else {
        riskText = "Your predicted risk is high.";
        barColor = "#f56565"; // red
    }

    // Update the results section
    resultsSection.style.display = 'block';
    riskLevelBar.style.width = `${riskPercentage}%`;
    riskLevelBar.style.backgroundColor = barColor;
    riskMessage.textContent = `${riskText} (${riskPercentage}%)`;

    resultsSection.scrollIntoView({ behavior: 'smooth' });
});
