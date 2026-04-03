import { useState, useEffect } from "react";
import { FaSignInAlt, FaSignOutAlt, FaIdBadge, FaCheckCircle } from "react-icons/fa";
import { api } from "./services/api";
import "./App.css";

function App() {
  const [dataHora, setDataHora] = useState(new Date());
  const [matricula, setMatricula] = useState("");
  const [senha, setSenha] = useState("");
  const [token, setToken] = useState(null);
  const [registros, setRegistros] = useState([]);
  const [sucesso, setSucesso] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [proximoEsperado, setProximoEsperado] = useState("ENTRADA_MANHA");

  // Atualiza relógio
  useEffect(() => {
    const timer = setInterval(() => {
      setDataHora(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Busca registros do dia quando logado
  useEffect(() => {
    if (token) {
      carregarRegistros();
    }
  }, [token]);

  const carregarRegistros = async () => {
    try {
      const data = await api.getRegistrosDia(token);
      setRegistros(data.registros || []);
      setProximoEsperado(data.proximoEsperado || "ENTRADA_MANHA");
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const data = await api.login(matricula, senha);
      setToken(data.token);
      setMatricula("");
      setSenha("");
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  };

  const handleRegistrarPonto = async (tipo) => {
    setErro("");
    setCarregando(true);

    try {
      const result = await api.registrarPonto(token, tipo);
      
      setSucesso(true);
      setTimeout(() => setSucesso(false), 2000);
      
      // Recarrega registros
      await carregarRegistros();
      
    } catch (err) {
      setErro(err.message);
      setTimeout(() => setErro(""), 3000);
    } finally {
      setCarregando(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setRegistros([]);
    setProximoEsperado("ENTRADA_MANHA");
  };

  // Mapeia os tipos para exibição
  const tipos = {
    ENTRADA_MANHA: "Entrada Manhã",
    SAIDA_MANHA: "Saída Manhã",
    ENTRADA_TARDE: "Entrada Tarde",
    SAIDA_NOITE: "Saída Noite",
  };

  // Verifica se um tipo já foi registrado
  const isRegistrado = (tipo) => {
    return registros.some(r => r.tipo === tipo);
  };

  // Verifica se é o próximo esperado
  const isProximo = (tipo) => {
    return tipo === proximoEsperado;
  };

  return (
    <div className="container">
      <div className="terminal">
        {/* LOGO */}
        <img src="/logo.png" alt="Logo" className="logo" />

        {/* RELÓGIO */}
        <div className="clock">
          {dataHora.toLocaleTimeString("pt-BR")}
          <div className="date">
            {dataHora.toLocaleDateString("pt-BR")}
          </div>
        </div>

        {/* TELA DE LOGIN */}
        {!token ? (
          <form onSubmit={handleLogin} className="login-form">
            <div className="input-wrapper">
              <FaIdBadge />
              <input
                type="text"
                placeholder="Matrícula"
                value={matricula}
                onChange={(e) => setMatricula(e.target.value)}
                className="input"
                disabled={carregando}
              />
            </div>
            <div className="input-wrapper">
              <input
                type="password"
                placeholder="Senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="input"
                disabled={carregando}
              />
            </div>
            <button type="submit" className="btn green" disabled={carregando}>
              {carregando ? "Carregando..." : "Entrar"}
            </button>
            {erro && <p className="erro-mensagem">{erro}</p>}
          </form>
        ) : (
          <>
            {/* ÁREA DE REGISTRO DE PONTO */}
            <div className="proximo-info">
              <p>Próximo registro: <strong>{tipos[proximoEsperado] || "Jornada finalizada"}</strong></p>
            </div>

            <div className="buttons-grid">
              <button
                onClick={() => handleRegistrarPonto("ENTRADA_MANHA")}
                className={`btn ${isRegistrado("ENTRADA_MANHA") ? "btn-disabled" : isProximo("ENTRADA_MANHA") ? "btn-green-active" : "btn-gray"}`}
                disabled={isRegistrado("ENTRADA_MANHA") || !isProximo("ENTRADA_MANHA") || carregando}
              >
                Entrada Manhã
              </button>

              <button
                onClick={() => handleRegistrarPonto("SAIDA_MANHA")}
                className={`btn ${isRegistrado("SAIDA_MANHA") ? "btn-disabled" : isProximo("SAIDA_MANHA") ? "btn-green-active" : "btn-gray"}`}
                disabled={isRegistrado("SAIDA_MANHA") || !isProximo("SAIDA_MANHA") || carregando}
              >
                Saída Manhã
              </button>

              <button
                onClick={() => handleRegistrarPonto("ENTRADA_TARDE")}
                className={`btn ${isRegistrado("ENTRADA_TARDE") ? "btn-disabled" : isProximo("ENTRADA_TARDE") ? "btn-green-active" : "btn-gray"}`}
                disabled={isRegistrado("ENTRADA_TARDE") || !isProximo("ENTRADA_TARDE") || carregando}
              >
                Entrada Tarde
              </button>

              <button
                onClick={() => handleRegistrarPonto("SAIDA_NOITE")}
                className={`btn ${isRegistrado("SAIDA_NOITE") ? "btn-disabled" : isProximo("SAIDA_NOITE") ? "btn-green-active" : "btn-gray"}`}
                disabled={isRegistrado("SAIDA_NOITE") || !isProximo("SAIDA_NOITE") || carregando}
              >
                Saída Noite
              </button>
            </div>

            <button onClick={handleLogout} className="btn logout-btn">
              Sair
            </button>

            {erro && <p className="erro-mensagem">{erro}</p>}
          </>
        )}

        {/* ANIMAÇÃO DE SUCESSO */}
        {sucesso && (
          <div className="success-animation">
            <FaCheckCircle size={40} />
            <p>Ponto registrado com sucesso!</p>
          </div>
        )}

        {/* HISTÓRICO */}
        {token && (
          <div className="history">
            <h3>Registros de Hoje</h3>
            {registros.length === 0 ? (
              <p>Nenhum registro ainda</p>
            ) : (
              registros.map((r, index) => (
                <p key={index}>
                  {tipos[r.tipo]}: {new Date(r.dataHora).toLocaleTimeString("pt-BR")}
                </p>
              ))
            )}
            {registros.length === 4 && (
              <p className="jornada-completa">✓ Jornada finalizada!</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;