// --- PASTE YOUR GEMINI API KEY HERE ---
const GEMINI_API_KEY = 'AIzaSyBW-qIZaX5Lr_TB0lGYbu-3tQRIHuwNYqg';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('horoscopeForm');
    const resultContainer = document.getElementById('result-container');
    const loader = document.getElementById('loader');
    const predictionText = document.getElementById('predictionText');
    const userNameDisplay = document.getElementById('userName');

    // Load saved data from LocalStorage
    const savedUser = JSON.parse(localStorage.getItem('horoscope_user_data'));
    if (savedUser) {
        document.getElementById('name').value = savedUser.name || '';
        document.getElementById('dob').value = savedUser.dob || '';
        document.getElementById('city').value = savedUser.city || '';
        document.getElementById('mobile').value = savedUser.mobile || '';
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userData = {
            name: document.getElementById('name').value,
            dob: document.getElementById('dob').value,
            city: document.getElementById('city').value,
            mobile: document.getElementById('mobile').value
        };

        if (!GEMINI_API_KEY || GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
            alert('Please add your Gemini API Key in script.js');
            return;
        }

        // Save to LocalStorage
        localStorage.setItem('horoscope_user_data', JSON.stringify(userData));

        // Show Loader
        form.style.display = 'none';
        loader.style.display = 'block';
        resultContainer.style.display = 'none';

        try {
            const horoscope = await getHoroscopeFromAI(userData, GEMINI_API_KEY);
            displayResult(userData.name, horoscope);
        } catch (error) {
            console.error('Horoscope Error:', error);
            alert(`Error: ${error.message}\n\nPlease check your API Key and connection.`);
            form.style.display = 'block';
        } finally {
            loader.style.display = 'none';
        }
    });

    async function getHoroscopeFromAI(data, key) {
        const prompt = `Act as a Vedic Astrologer. Generate a personalized Indian horoscope for:
        Name: ${data.name}
        Date of Birth: ${data.dob}
        City: ${data.city}
        
        Provide a detailed prediction including:
        1. Personality traits based on their birth date.
        2. Career and Wealth outlook.
        3. Relationship and Health advice.
        
        Keep the tone mystical yet encouraging. Use Indian astrological terms like 'Rashi', 'Graha', and 'Karma' naturally. The output should be in Hindi-English (Hinglish) mix as preferred by Indian users.`;

        // Using v1beta and gemini-3-flash-preview (Latest for May 2026)
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${key}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        if (!response.ok) {
            let errorMsg = 'API Request Failed';
            try {
                const errorData = await response.json();
                errorMsg = errorData.error.message || errorMsg;
            } catch (e) {
                errorMsg = `HTTP Error ${response.status}: ${response.statusText}`;
            }
            throw new Error(errorMsg);
        }

        const result = await response.json();
        if (result.candidates && result.candidates[0].content && result.candidates[0].content.parts) {
            return result.candidates[0].content.parts[0].text;
        } else {
            throw new Error('Unexpected API response structure');
        }
    }

    function displayResult(name, text) {
        userNameDisplay.textContent = `Namaste, ${name}! Here is your Star Reading:`;

        // Format the text slightly (handle newlines)
        predictionText.innerHTML = text.replace(/\n/g, '<br>');

        resultContainer.style.display = 'block';

        // Add a 'Reset' button logic
        const resetBtn = document.createElement('button');
        resetBtn.textContent = 'Consult Again';
        resetBtn.style.marginTop = '1rem';
        resetBtn.style.background = 'transparent';
        resetBtn.style.border = '1px solid #ffd700';
        resetBtn.style.color = '#ffd700';

        resetBtn.onclick = () => {
            form.style.display = 'block';
            resultContainer.style.display = 'none';
            resetBtn.remove();
        };

        resultContainer.appendChild(resetBtn);
    }
});
