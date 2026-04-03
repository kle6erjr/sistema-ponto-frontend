// src/services/api.js
const API_URL = "https://sistema-ponto-backend-kts2.onrender.com";

export const api = {
  // Login
  async login(matricula, senha) {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ matricula, senha }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.erro || "Erro no login");
    }

    return response.json();
  },

  // Registrar ponto (4 batidas)
  async registrarPonto(token, tipo) {
    const response = await fetch(`${API_URL}/registros`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ tipo }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.erro || error.mensagem || "Erro ao registrar ponto");
    }

    return response.json();
  },

  // Buscar registros do dia
  async getRegistrosDia(token) {
    const response = await fetch(`${API_URL}/registros/dia`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.erro || "Erro ao buscar registros");
    }

    return response.json();
  },
};