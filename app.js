// Text-to-Video Generator - Simple Working Version
// User enters their own API key (like before)

const translations = {
    ar: {
        appTitle: 'مولّد الفيديو السينمائي',
        appSubtitle: 'حوّل نصك إلى فيديو سينمائي مذهل باستخدام الذكاء الاصطناعي',
        apiTitle: '⚙️ إعدادات API',
        apiKeyLabel: 'مفتاح Replicate API',
        apiKeyHint: 'احصل على مفتاحك من replicate.com/account',
        saveApiText: '💾 حفظ المفتاح',
        inputTitle: '📝 أدخل وصف الفيديو',
        textPlaceholder: 'صف المشهد بالتفصيل... مثلاً: كريستيانو رونالدو يركل الكرة ويسجل هدف رائع',
        settingsTitle: '🎨 إعدادات الفيديو',
        styleLabel: 'نمط الفيديو',
        aspectRatioLabel: 'نسبة العرض',
        resolutionLabel: 'الدقة',
        generateText: 'توليد الفيديو',
        progressTitle: '⏳ جاري التوليد...',
        progressStatusPreparing: 'جاري الإعداد...',
        progressStatusGenerating: 'جاري توليد الفيديو... (2-10 دقائق)',
        progressStatusProcessing: 'جاري المعالجة...',
        progressStatusFinalizing: 'المراحل الأخيرة...',
        cancelText: '❌ إلغاء',
        resultTitle: '✨ الفيديو جاهز!',
        downloadText: 'تحميل الفيديو',
        newVideoText: 'توليد فيديو جديد',
        footerText: 'مدعوم بـ Minimax AI - فيديوهات 6 ثواني 🎬',
        errorApiKey: '⚠️ الرجاء إدخال مفتاح API أولاً',
        errorTextEmpty: '⚠️ الرجاء إدخال وصف للفيديو',
        errorTextShort: '⚠️ الوصف قصير جداً (10 أحرف على الأقل)',
        errorGeneration: '❌ حدث خطأ أثناء التوليد',
        successApiSaved: '✅ تم حفظ مفتاح API بنجاح',
        langText: 'EN'
    },
    en: {
        appTitle: 'Cinematic Video Generator',
        appSubtitle: 'Transform your text into stunning cinematic videos using AI',
        apiTitle: '⚙️ API Settings',
        apiKeyLabel: 'Replicate API Key',
        apiKeyHint: 'Get your key from replicate.com/account',
        saveApiText: '💾 Save Key',
        inputTitle: '📝 Enter Video Description',
        textPlaceholder: 'Describe the scene... e.g., Cristiano Ronaldo kicks the ball and scores',
        settingsTitle: '🎨 Video Settings',
        styleLabel: 'Video Style',
        aspectRatioLabel: 'Aspect Ratio',
        resolutionLabel: 'Resolution',
        generateText: 'Generate Video',
        progressTitle: '⏳ Generating...',
        progressStatusPreparing: 'Preparing...',
        progressStatusGenerating: 'Generating video... (2-10 minutes)',
        progressStatusProcessing: 'Processing...',
        progressStatusFinalizing: 'Finalizing...',
        cancelText: '❌ Cancel',
        resultTitle: '✨ Video Ready!',
        downloadText: 'Download Video',
        newVideoText: 'Generate New Video',
        footerText: 'Powered by Minimax AI - 6 second videos 🎬',
        errorApiKey: '⚠️ Please enter your API key first',
        errorTextEmpty: '⚠️ Please enter a video description',
        errorTextShort: '⚠️ Description is too short (minimum 10 characters)',
        errorGeneration: '❌ Error occurred during generation',
        successApiSaved: '✅ API key saved successfully',
        langText: 'ع'
    }
};

let currentLanguage = 'ar';
let apiKey = '';
let generationId = null;
let pollInterval = null;

const elements = {
    langBtn: document.getElementById('langBtn'),
    langText: document.getElementById('langText'),
    apiToggle: document.getElementById('apiToggle'),
    apiContent: document.getElementById('apiContent'),
    apiKeyInput: document.getElementById('apiKey'),
    toggleApiKeyBtn: document.getElementById('toggleApiKey'),
    saveApiKeyBtn: document.getElementById('saveApiKey'),
    textInput: document.getElementById('textInput'),
    charCount: document.getElementById('charCount'),
    videoStyle: document.getElementById('videoStyle'),
    aspectRatio: document.getElementById('aspectRatio'),
    resolution: document.getElementById('resolution'),
    generateBtn: document.getElementById('generateBtn'),
    progressSection: document.getElementById('progressSection'),
    progressFill: document.getElementById('progressFill'),
    progressStatus: document.getElementById('progressStatus'),
    cancelBtn: document.getElementById('cancelBtn'),
    resultSection: document.getElementById('resultSection'),
    resultVideo: document.getElementById('resultVideo'),
    downloadBtn: document.getElementById('downloadBtn'),
    newVideoBtn: document.getElementById('newVideoBtn')
};

function init() {
    const savedKey = localStorage.getItem('replicate_api_key');
    if (savedKey) {
        apiKey = savedKey;
        elements.apiKeyInput.value = savedKey;
    }

    const savedLang = localStorage.getItem('preferred_language');
    if (savedLang) currentLanguage = savedLang;

    elements.langBtn.addEventListener('click', toggleLanguage);
    elements.apiToggle.addEventListener('click', toggleApiSection);
    elements.toggleApiKeyBtn.addEventListener('click', toggleApiKeyVisibility);
    elements.saveApiKeyBtn.addEventListener('click', saveApiKey);
    elements.textInput.addEventListener('input', updateCharCount);
    elements.generateBtn.addEventListener('click', generateVideo);
    elements.cancelBtn.addEventListener('click', cancelGeneration);
    elements.downloadBtn.addEventListener('click', downloadVideo);
    elements.newVideoBtn.addEventListener('click', resetForNewVideo);

    updateLanguage();
}

function toggleLanguage() {
    currentLanguage = currentLanguage === 'ar' ? 'en' : 'ar';
    localStorage.setItem('preferred_language', currentLanguage);
    updateLanguage();
}

function updateLanguage() {
    const html = document.documentElement;
    const t = translations[currentLanguage];
    html.lang = currentLanguage;
    html.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';

    document.getElementById('appTitle').textContent = t.appTitle;
    document.getElementById('appSubtitle').textContent = t.appSubtitle;
    document.getElementById('apiTitle').textContent = t.apiTitle;
    document.getElementById('apiKeyLabel').textContent = t.apiKeyLabel;
    document.getElementById('apiKeyHint').textContent = t.apiKeyHint;
    document.getElementById('saveApiText').textContent = t.saveApiText;
    document.getElementById('inputTitle').textContent = t.inputTitle;
    elements.textInput.placeholder = t.textPlaceholder;
    document.getElementById('settingsTitle').textContent = t.settingsTitle;
    document.getElementById('styleLabel').textContent = t.styleLabel;
    document.getElementById('aspectRatioLabel').textContent = t.aspectRatioLabel;
    document.getElementById('resolutionLabel').textContent = t.resolutionLabel;
    document.getElementById('generateText').textContent = t.generateText;
    document.getElementById('progressTitle').textContent = t.progressTitle;
    document.getElementById('cancelText').textContent = t.cancelText;
    document.getElementById('resultTitle').textContent = t.resultTitle;
    document.getElementById('downloadText').textContent = t.downloadText;
    document.getElementById('newVideoText').textContent = t.newVideoText;
    document.getElementById('footerText').textContent = t.footerText;
    elements.langText.textContent = t.langText;
}

function toggleApiSection() {
    elements.apiContent.classList.toggle('collapsed');
    elements.apiToggle.classList.toggle('active');
}

function toggleApiKeyVisibility() {
    const type = elements.apiKeyInput.type;
    elements.apiKeyInput.type = type === 'password' ? 'text' : 'password';
    elements.toggleApiKeyBtn.querySelector('span').textContent = type === 'password' ? '🙈' : '👁️';
}

function updateCharCount() {
    const count = elements.textInput.value.length;
    elements.charCount.textContent = count;
    elements.charCount.style.color = count > 450 ? 'var(--color-error)' : 'var(--color-primary)';
}

function saveApiKey() {
    const key = elements.apiKeyInput.value.trim();
    if (!key) {
        alert(translations[currentLanguage].errorApiKey);
        return;
    }
    apiKey = key;
    localStorage.setItem('replicate_api_key', key);
    alert(translations[currentLanguage].successApiSaved);
}

async function generateVideo() {
    const t = translations[currentLanguage];

    if (!apiKey) {
        alert(t.errorApiKey);
        elements.apiContent.classList.remove('collapsed');
        elements.apiKeyInput.focus();
        return;
    }

    const text = elements.textInput.value.trim();
    if (!text) {
        alert(t.errorTextEmpty);
        return;
    }
    if (text.length < 10) {
        alert(t.errorTextShort);
        return;
    }

    elements.progressSection.classList.remove('hidden');
    elements.resultSection.classList.add('hidden');
    elements.generateBtn.disabled = true;
    elements.progressFill.style.width = '10%';
    elements.progressStatus.textContent = t.progressStatusPreparing;

    try {
        const prompt = `${text}. Cinematic ${elements.videoStyle.value} style, smooth camera movement, high quality.`;

        const response = await fetch('https://api.replicate.com/v1/models/minimax/video-01/predictions', {
            method: 'POST',
            headers: {
                'Authorization': `Token ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                input: {
                    prompt: prompt,
                    prompt_optimizer: true
                }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Failed to create prediction');
        }

        const data = await response.json();
        generationId = data.id;

        elements.progressFill.style.width = '30%';
        elements.progressStatus.textContent = t.progressStatusGenerating;

        pollForCompletion();

    } catch (error) {
        console.error('Generation error:', error);
        alert(t.errorGeneration + ': ' + error.message);
        elements.progressSection.classList.add('hidden');
        elements.generateBtn.disabled = false;
    }
}

async function pollForCompletion() {
    const t = translations[currentLanguage];

    pollInterval = setInterval(async () => {
        try {
            const response = await fetch(`https://api.replicate.com/v1/predictions/${generationId}`, {
                headers: { 'Authorization': `Token ${apiKey}` }
            });

            const prediction = await response.json();

            if (prediction.status === 'succeeded') {
                clearInterval(pollInterval);
                elements.progressFill.style.width = '100%';
                elements.progressStatus.textContent = t.progressStatusFinalizing;

                setTimeout(() => {
                    elements.progressSection.classList.add('hidden');
                    elements.resultSection.classList.remove('hidden');
                    elements.resultVideo.src = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
                    elements.resultVideo.load();
                    elements.generateBtn.disabled = false;
                    elements.resultSection.scrollIntoView({ behavior: 'smooth' });
                }, 1000);
            } else if (prediction.status === 'failed') {
                clearInterval(pollInterval);
                throw new Error('Video generation failed');
            } else if (prediction.status === 'processing' || prediction.status === 'starting') {
                elements.progressFill.style.width = '60%';
                elements.progressStatus.textContent = t.progressStatusProcessing;
            }
        } catch (error) {
            clearInterval(pollInterval);
            console.error('Polling error:', error);
            alert(t.errorGeneration + ': ' + error.message);
            elements.progressSection.classList.add('hidden');
            elements.generateBtn.disabled = false;
        }
    }, 2000);
}

function cancelGeneration() {
    if (pollInterval) clearInterval(pollInterval);
    elements.progressSection.classList.add('hidden');
    elements.generateBtn.disabled = false;
}

function resetForNewVideo() {
    elements.resultSection.classList.add('hidden');
    elements.textInput.value = '';
    updateCharCount();
    elements.textInput.focus();
}

function downloadVideo() {
    const videoUrl = elements.resultVideo.src;
    if (!videoUrl) return;

    const link = document.createElement('a');
    link.href = videoUrl;
    link.download = `cinematic-video-${Date.now()}.mp4`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

document.addEventListener('DOMContentLoaded', init);
