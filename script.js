// Elements
const form = document.getElementById('diet-form');
const formSection = document.getElementById('form-section');
const resultsSection = document.getElementById('results-section');
const resetBtn = document.getElementById('reset-btn');
const groceryBtn = document.getElementById('grocery-btn');
const groceryModal = document.getElementById('grocery-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalOverlay = document.getElementById('modal-overlay');
const groceryListContainer = document.getElementById('grocery-list-container');
const copyGroceryBtn = document.getElementById('copy-grocery-btn');

// Metric Modal Elements
const metricModal = document.getElementById('metric-modal');
const metricModalTitle = document.getElementById('metric-modal-title');
const metricModalBody = document.getElementById('metric-modal-body');
const closeMetricModalBtn = document.getElementById('close-metric-modal-btn');
const metricModalOverlay = document.getElementById('metric-modal-overlay');

// Metric Cards
const cardCalories = document.getElementById('card-calories');
const cardWater = document.getElementById('card-water');
const cardDeficit = document.getElementById('card-deficit');

// Output elements Let's make sure we update them
const resCalories = document.getElementById('res-calories');
const resWater = document.getElementById('res-water');
const resDeficit = document.getElementById('res-deficit');
const resPreference = document.getElementById('res-preference');
const mealPlanContainer = document.getElementById('meal-plan-container');

// Kerala Meal Database
const mealsRef = {
    veg: {
        breakfast: [
            "Puttu with Kadala Curry & 1 Banana",
            "Appam with Vegetable Stew",
            "Idiyappam with Green Peas Curry",
            "Oats Upma with Mixed Vegetables",
            "Dosa with Sambar & Coconut Chutney",
            "Idli with Sambar & Tomato Chutney",
            "Gothambu Dosa (Wheat Dosa) with Onion Chutney"
        ],
        lunch: [
            "Kerala Red Rice (1 cup) with Sambar, Cabbage Thoran, and Buttermilk",
            "Brown Rice with Parippu (Dal) Curry, Beans Mezhukkupuratti, and Salad",
            "Kerala Meals - Rice (1 cup), Avial, Moru Curry, and Papadam (small)",
            "Chappathi (2) with Veg Kurma and Mixed Salad",
            "Red Rice with Rasam, Beetroot Pachadi, and Spinach Thoran",
            "Vegetable Biriyani (moderate portion) with Raita and Pickle",
            "Broken Wheat (Nurukku Gothambu) with Dal and Veggies"
        ],
        dinner: [
            "Chappathi (2) with Mixed Vegetable Curry",
            "Oats Kanji (Porridge) with Cherupayar (Green Gram) Curry",
            "Puttu (wheat) with Cherupayar and Papadam",
            "Dosa (2) with Tomato Curry",
            "Vegetable Soup with 2 Slices Whole Wheat Bread",
            "Appam (2) with Kadala Curry",
            "Broken Wheat Upma with Vegetables"
        ]
    },
    nonveg: {
        breakfast: [
            "Puttu with Egg Roast (2 eggs)",
            "Appam with Chicken Stew",
            "Idiyappam with Egg Curry",
            "Dosa with Chicken Curry (light)",
            "Idli with Sambar and 1 Boiled Egg",
            "Oats Upma with Mixed Veg and 2 Boiled Egg Whites",
            "Gothambu Dosa (Wheat Dosa) with Egg Roast"
        ],
        lunch: [
            "Kerala Red Rice (1 cup) with Ayala/Sardine Fish Curry, Cabbage Thoran",
            "Brown Rice with Chicken Curry (Naadan style, less oil), Salad",
            "Kerala Meals - Rice (1 cup), Fish Fry (1 small, shallow fried), Moru Curry",
            "Chappathi (2) with Beef Curry (Lean cuts, moderate portion)",
            "Chicken Biriyani (Thalassery style, controlled portion 1.5 cups) with Raita",
            "Red Rice with Prawns Curry and Beans Mezhukkupuratti",
            "Rice with Mutton Stew and Mixed Salad"
        ],
        dinner: [
            "Chappathi (2) with Chicken Pepper Roast",
            "Oats Kanji with Boiled Egg and Pickle",
            "Puttu (wheat) with Fish Curry (Mathi or Ayala)",
            "Appam (2) with Egg Roast",
            "Chicken Soup (clear) with Grilled Fish portion",
            "Dosa (2) with Chicken Mappas",
            "Grilled Chicken (Naadan marinade) with Salad"
        ]
    }
};

// Global variables to store current calculations for modals
let currentData = {
    bmr: 0,
    tdee: 0,
    deficit: 0,
    targetCalories: 0,
    waterLiters: 0,
    weight: 0,
    activityLevel: 0
};

// Form submission handler
form.addEventListener('submit', function (e) {
    e.preventDefault();

    // Get input values
    const gender = document.getElementById('gender').value;
    const age = parseInt(document.getElementById('age').value);
    const weight = parseFloat(document.getElementById('weight').value);
    const height = parseFloat(document.getElementById('height').value);
    const activityLevel = parseFloat(document.getElementById('activity').value);
    const preference = document.getElementById('preference').value;
    const goalSpeed = document.getElementById('goal_speed').value;

    // 1. Calculate BMR (Mifflin-St Jeor Equation)
    let bmr;
    if (gender === 'male') {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // 2. Calculate TDEE (Total Daily Energy Expenditure)
    const tdee = bmr * activityLevel;

    // 3. Calculate Target Calories based on Goal Speed
    let deficit = 0;
    if (goalSpeed === 'slow') deficit = 250;
    else if (goalSpeed === 'moderate') deficit = 500;
    else if (goalSpeed === 'aggressive') deficit = 1000;

    // Calculate daily target (Ensure it never drops below safe minimums: 1200 for women, 1500 for men)
    let targetCalories = tdee - deficit;
    const minCalories = gender === 'male' ? 1500 : 1200;

    if (targetCalories < minCalories) {
        targetCalories = minCalories;
        // recalculate actual deficit
        deficit = tdee - targetCalories;
    }

    // 4. Calculate Water Intake (roughly 33-35ml per kg of body weight, plus activity adjustment)
    let waterLiters = (weight * 0.033).toFixed(1);
    const baseWater = waterLiters; // store base before adding activity
    if (activityLevel > 1.4) {
        waterLiters = (parseFloat(waterLiters) + 0.5).toFixed(1); // Add 0.5L for active people
    }

    // Save for modals
    currentData = {
        bmr: Math.round(bmr),
        tdee: Math.round(tdee),
        deficit: Math.round(deficit),
        targetCalories: Math.round(targetCalories),
        waterLiters: waterLiters,
        baseWater: baseWater,
        weight: weight,
        activityLevelText: document.getElementById('activity').options[document.getElementById('activity').selectedIndex].text
    };

    // Update UI
    resCalories.textContent = `${Math.round(targetCalories)} kcal`;
    resWater.textContent = `${waterLiters} Liters`;
    resDeficit.textContent = `-${Math.round(deficit)} kcal`;
    resPreference.textContent = preference === 'veg' ? 'Vegetarian' : 'Non-Vegetarian';

    // Set dynamic badge styles
    if (preference === 'veg') {
        resPreference.style.background = 'rgba(16, 185, 129, 0.2)';
        resPreference.style.color = 'var(--primary)';
        resPreference.style.borderColor = 'rgba(16, 185, 129, 0.3)';
    } else {
        resPreference.style.background = 'rgba(239, 68, 68, 0.2)';
        resPreference.style.color = '#ef4444';
        resPreference.style.borderColor = 'rgba(239, 68, 68, 0.3)';
    }

    // Generate Meal Plan HTML
    generateMealPlanUI(preference);

    // Switch Views
    formSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    resultsSection.classList.add('slide-up');

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Reset Form Handler
resetBtn.addEventListener('click', function () {
    form.reset();
    resultsSection.classList.add('hidden');
    resultsSection.classList.remove('slide-up');
    formSection.classList.remove('hidden');
    formSection.classList.add('fade-in');
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

function shuffleArray(array) {
    // Helper to shuffle the meals for variety
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
}

function generateMealPlanUI(pref) {
    mealPlanContainer.innerHTML = ''; // Clear existing
    currentGeneratedMeals = []; // Reset this global map

    const db = mealsRef[pref];
    // Shuffle the arrays so it's different (or at least somewhat random) if generated again
    const breakfastOptions = shuffleArray(db.breakfast);
    const lunchOptions = shuffleArray(db.lunch);
    const dinnerOptions = shuffleArray(db.dinner);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    days.forEach((day, index) => {
        // Expand the first day by default
        const isActive = index === 0 ? 'active' : '';

        // Pick meal (cycle through the 7 options)
        const bf = breakfastOptions[index % breakfastOptions.length];
        const lh = lunchOptions[index % lunchOptions.length];
        const dn = dinnerOptions[index % dinnerOptions.length];

        currentGeneratedMeals.push(bf, lh, dn);

        const dayCard = document.createElement('div');
        dayCard.className = `day-card ${isActive}`;

        dayCard.innerHTML = `
            <div class="day-header">
                <h3>${day}</h3>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="chevron"><path d="m6 9 6 6 6-6"/></svg>
            </div>
            <div class="day-content">
                <div class="meal-slot">
                    <h4>Breakfast</h4>
                    <p>${bf}</p>
                </div>
                <div class="meal-slot">
                    <h4>Lunch</h4>
                    <p>${lh}</p>
                </div>
                <div class="meal-slot">
                    <h4>Dinner</h4>
                    <p>${dn}</p>
                </div>
            </div>
        `;

        // Add accordion logic
        dayCard.querySelector('.day-header').addEventListener('click', function () {
            // Close all others
            document.querySelectorAll('.day-card').forEach(card => {
                if (card !== dayCard) {
                    card.classList.remove('active');
                }
            });
            // Toggle current
            dayCard.classList.toggle('active');
        });

        mealPlanContainer.appendChild(dayCard);
    });

    generateGroceryList();
}

// --- Grocery List Logic ---
let currentGeneratedMeals = [];

const ingredientMap = {
    produce: [
        { key: /banana/i, name: "Bananas" },
        { key: /vegetable|veg|stew|kurma|avial/i, name: "Mixed Vegetables (Carrot, Beans, Potato, Green Peas)" },
        { key: /onion/i, name: "Onions" },
        { key: /tomato/i, name: "Tomatoes" },
        { key: /cabbage/i, name: "Cabbage" },
        { key: /beetroot/i, name: "Beetroot" },
        { key: /spinach|cheera/i, name: "Spinach/Cheera" },
        { key: /salad/i, name: "Salad Greens (Cucumber, Leafy Greens)" }
    ],
    pantry: [
        { key: /puttu|appam|idiyappam|dosa|idli/i, name: "Rice Flour / Ready Mix (Appam/Puttu/Idiyappam/Dosa)" },
        { key: /oats/i, name: "Rolled Oats" },
        { key: /gothambu|chappathi|wheat/i, name: "Whole Wheat Flour (Atta)" },
        { key: /rice|biriyani|kanji/i, name: "Rice (Kerala Red, Brown, or Biriyani Rice)" },
        { key: /kadala/i, name: "Kadala (Black Chickpeas)" },
        { key: /cherupayar/i, name: "Cherupayar (Green Gram)" },
        { key: /sambar|parippu|dal|rasam/i, name: "Toor Dal / Moong Dal" },
        { key: /coconut|chutney/i, name: "Grated Coconut" },
        { key: /bread/i, name: "Whole Wheat Bread" },
        { key: /papadam/i, name: "Papadams" }
    ],
    dairy_refrigerated: [
        { key: /buttermilk|moru/i, name: "Curd/Buttermilk" },
        { key: /raita/i, name: "Yogurt for Raita" }
    ],
    meat_seafood: [
        { key: /egg/i, name: "Eggs (1-2 Dozen)" },
        { key: /chicken/i, name: "Chicken (approx 1.5 - 2 kg)" },
        { key: /fish|sardine|ayala|mathi|prawns/i, name: "Local Fish / Seafood" },
        { key: /beef/i, name: "Lean Beef" },
        { key: /mutton/i, name: "Mutton" }
    ]
};

function generateGroceryList() {
    groceryListContainer.innerHTML = '';

    const shoppingList = {
        produce: new Set(),
        pantry: new Set(),
        dairy_refrigerated: new Set(),
        meat_seafood: new Set()
    };

    shoppingList.pantry.add("Cooking Oil (Coconut Oil or Olive/Canola)");
    shoppingList.pantry.add("Spices (Chilli, Turmeric, Coriander, Pepper, Garam Masala)");
    shoppingList.pantry.add("Salt & Sugar/Jaggery");
    shoppingList.produce.add("Ginger, Garlic, Green Chillies, Curry Leaves");

    currentGeneratedMeals.forEach(meal => {
        Object.keys(ingredientMap).forEach(category => {
            ingredientMap[category].forEach(item => {
                if (item.key.test(meal)) {
                    shoppingList[category].add(item.name);
                }
            });
        });
    });

    const categoryTitles = {
        produce: "Fresh Produce 🥬",
        pantry: "Pantry & Staples 🌾",
        dairy_refrigerated: "Dairy & Refrigerated 🥛",
        meat_seafood: "Meat, Seafood & Eggs 🥚"
    };

    let clipboardText = "Weekly Grocery List\n\n";

    Object.keys(shoppingList).forEach(category => {
        if (shoppingList[category].size > 0) {
            const section = document.createElement('div');
            section.className = 'category-section';

            const title = document.createElement('h3');
            title.textContent = categoryTitles[category];
            section.appendChild(title);

            clipboardText += `${categoryTitles[category]}\n`;

            const ul = document.createElement('ul');
            ul.className = 'grocery-list-ul';

            shoppingList[category].forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                ul.appendChild(li);
                clipboardText += `- ${item}\n`;
            });

            section.appendChild(ul);
            groceryListContainer.appendChild(section);
            clipboardText += "\n";
        }
    });

    copyGroceryBtn.onclick = () => {
        navigator.clipboard.writeText(clipboardText).then(() => {
            const originalHTML = copyGroceryBtn.innerHTML;
            copyGroceryBtn.innerHTML = "Copied! ✓";
            copyGroceryBtn.style.background = "#10B981";
            setTimeout(() => {
                copyGroceryBtn.innerHTML = originalHTML;
                copyGroceryBtn.style.background = "";
            }, 2000);
        });
    };
}

function showGroceryModal() {
    groceryModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeGroceryModal() {
    groceryModal.classList.add('hidden');
    document.body.style.overflow = '';
}

groceryBtn.addEventListener('click', showGroceryModal);
closeModalBtn.addEventListener('click', closeGroceryModal);
modalOverlay.addEventListener('click', closeGroceryModal);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (!groceryModal.classList.contains('hidden')) {
            closeGroceryModal();
        }
        if (!metricModal.classList.contains('hidden')) {
            closeMetricModal();
        }
    }
});

// --- Metric Modal Logic ---

function showMetricModal(type) {
    metricModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Populate Data based on type
    if (type === 'calories') {
        metricModalTitle.textContent = "Daily Calories Breakdown";
        metricModalBody.innerHTML = `
            <div class="metric-highlight">${currentData.targetCalories} kcal / day</div>
            
            <div class="metric-detail-item">
                <div class="metric-detail-label">1. Basal Metabolic Rate (BMR)</div>
                <div class="metric-detail-value">Your body burns <b>${currentData.bmr} kcal</b> just to stay alive at rest (based on the Mifflin-St Jeor equation).</div>
            </div>
            
            <div class="metric-detail-item">
                <div class="metric-detail-label">2. Activity Multiplier</div>
                <div class="metric-detail-value">Because you are <i>${currentData.activityLevelText}</i>, your Total Daily Energy Expenditure (TDEE) is <b>${currentData.tdee} kcal</b>.</div>
            </div>
            
            <div class="metric-detail-item">
                <div class="metric-detail-label">3. The Math</div>
                <div class="metric-detail-value">TDEE (${currentData.tdee}) - Target Deficit (${currentData.deficit}) = <b>${currentData.targetCalories} kcal</b> target.</div>
            </div>
        `;
    } else if (type === 'water') {
        metricModalTitle.textContent = "Water Intake Calculation";
        metricModalBody.innerHTML = `
            <div class="metric-highlight">${currentData.waterLiters} Liters / day</div>
            
            <div class="metric-detail-item">
                <div class="metric-detail-label">Base Requirement</div>
                <div class="metric-detail-value">You need roughly 33ml per kg of body weight. For your weight (${currentData.weight}kg), this comes out to <b>${currentData.baseWater} Liters</b>.</div>
            </div>
            
            <div class="metric-detail-item">
                <div class="metric-detail-label">Activity Adjustment</div>
                <div class="metric-detail-value">${currentData.waterLiters > currentData.baseWater ? 'Because of your higher activity level, we added an extra 0.5 Liters to rehydrate properly.' : 'Based on your activity level, your base hydration level is sufficient, though you can drink more if thirsty.'}</div>
            </div>
        `;
    } else if (type === 'deficit') {
        metricModalTitle.textContent = "Target Deficit Explained";
        metricModalBody.innerHTML = `
            <div class="metric-highlight">-${currentData.deficit} kcal / day</div>
            
            <div class="metric-detail-item">
                <div class="metric-detail-label">What is a calorie deficit?</div>
                <div class="metric-detail-value">A calorie deficit occurs when you consume fewer calories than your body burns in a day, which ultimately forces your body to burn stored fat for energy.</div>
            </div>
            
            <div class="metric-detail-item">
                <div class="metric-detail-label">Your Goal Speed</div>
                <div class="metric-detail-value">You selected a deficit of <b>${currentData.deficit} kcal</b>. A deficit of 500 kcal per day generally leads to about 0.5kg of fat loss per week.</div>
            </div>
        `;
    }
}

function closeMetricModal() {
    metricModal.classList.add('hidden');
    document.body.style.overflow = '';
}

// Event Listeners for Metric Modals
cardCalories.addEventListener('click', () => showMetricModal('calories'));
cardWater.addEventListener('click', () => showMetricModal('water'));
cardDeficit.addEventListener('click', () => showMetricModal('deficit'));

closeMetricModalBtn.addEventListener('click', closeMetricModal);
metricModalOverlay.addEventListener('click', closeMetricModal);
