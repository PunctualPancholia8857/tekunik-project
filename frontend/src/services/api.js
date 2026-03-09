const API_URL = 'http://localhost:5000/api';

export const submitContactForm = async (formData) => {
    try {
        const response = await fetch(`${API_URL}/contact`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

export const submitWebProject = async (formData) => {
    try {
        const response = await fetch(`${API_URL}/web-project`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

export const submitMobileProject = async (formData) => {
    try {
        const response = await fetch(`${API_URL}/mobile-project`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Something went wrong');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

// --- Step-by-step save helpers ---

export const createWebProjectDraft = async (stepData) => {
    const response = await fetch(`${API_URL}/web-project/draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stepData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
};

export const updateWebProjectStep = async (id, stepData) => {
    const response = await fetch(`${API_URL}/web-project/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stepData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
};

export const finalizeWebProject = async (id) => {
    const response = await fetch(`${API_URL}/web-project/${id}/finalize`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
};

export const createMobileProjectDraft = async (stepData) => {
    const response = await fetch(`${API_URL}/mobile-project/draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stepData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
};

export const updateMobileProjectStep = async (id, stepData) => {
    const response = await fetch(`${API_URL}/mobile-project/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stepData),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
};

export const finalizeMobileProject = async (id) => {
    const response = await fetch(`${API_URL}/mobile-project/${id}/finalize`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return data;
};
