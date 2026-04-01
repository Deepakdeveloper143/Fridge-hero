document.addEventListener('DOMContentLoaded', () => {
    const apiKeyInput = document.getElementById('apiKey');
    const ing1Input = document.getElementById('ingredient1');
    const ing2Input = document.getElementById('ingredient2');
    const ing3Input = document.getElementById('ingredient3');
    const cookBtn = document.getElementById('cookBtn');
    const loadingDiv = document.getElementById('loading');
    const resultCard = document.getElementById('resultCard');
    const recipeContentDiv = document.getElementById('recipeContent');

    // Load saved API key if it exists
    const savedApiKey = localStorage.getItem('groq_api_key');
    if (savedApiKey) {
        apiKeyInput.value = savedApiKey;
    }

    cookBtn.addEventListener('click', async () => {
        const apiKey = apiKeyInput.value.trim();
        const ing1 = ing1Input.value.trim();
        const ing2 = ing2Input.value.trim();
        const ing3 = ing3Input.value.trim();

        if (!apiKey) {
            alert('Please enter your Groq API Key first! 🔑');
            return;
        }

        const ingredients = [ing1, ing2, ing3].filter(i => i.length > 0);

        if (ingredients.length === 0) {
            alert('Please enter at least one ingredient to cook magic! ✨');
            return;
        }

        // Save valid API key for next time
        localStorage.setItem('groq_api_key', apiKey);

        // UI states
        cookBtn.disabled = true;
        cookBtn.textContent = 'Cooking... 🍳';
        loadingDiv.classList.remove('hidden');
        resultCard.classList.add('hidden');
        recipeContentDiv.innerHTML = '';

        try {
            const prompt = `I have the following ingredients in my fridge: ${ingredients.join(', ')}. 
            Please act as a world-class chef and give me one creative, delicious recipe I can make with these. 
            Format the response nicely in Markdown with a catchy title (# Title), estimated time, ingredients list, and step-by-step instructions.`;

            const recipeText = await generateWithGroq(apiKey, prompt);

            // Render Markdown using marked.js
            recipeContentDiv.innerHTML = marked.parse(recipeText);

            // Show result
            loadingDiv.classList.add('hidden');
            resultCard.classList.remove('hidden');

            // Scroll to recipes smoothly
            resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

        } catch (error) {
            console.error(error);
            loadingDiv.classList.add('hidden');
            alert('Oops! Something went wrong while cooking up the magic. Check your API key or try again.');
        } finally {
            cookBtn.disabled = false;
            cookBtn.textContent = 'Cook Magic ✨';
        }
    });

    async function generateWithGroq(apiKey, prompt) {
        const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

        const requestBody = {
            model: "llama-3.1-8b-instant",
            messages: [{
                role: "user",
                content: prompt
            }],
            temperature: 0.7,
            max_tokens: 800
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to generate content from Groq API');
        }

        const data = await response.json();

        if (data.choices && data.choices.length > 0 && data.choices[0].message) {
            return data.choices[0].message.content;
        } else {
            throw new Error('Unexpected response structure from Groq API');
        }
    }
});
