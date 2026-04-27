import { useState, useEffect, useRef } from "react"
import MesaView from "./components/MesaView"
import Modal from "./components/Modal"
import { cardapio as base } from "./data/cardapio"
import "./App.css"

const categorias = [
  { id: "entrada", nome: "Entradas", emoji: "🍟" },
  { id: "prato", nome: "Pratos", emoji: "🍔" },
  { id: "bebida", nome: "Bebidas", emoji: "🥤" },
  { id: "sobremesa", nome: "Sobremesas", emoji: "🍰" }
]

// Posições iniciais em grelha
function gerarPosicoesIniciais(n) {
  const cols = 4
  const cellW = 180
  const cellH = 160
  return Array.from({ length: n }, (_, i) => ({
    x: (i % cols) * cellW + 20,
    y: Math.floor(i / cols) * cellH + 20
  }))
}

function App() {
  const [mesas, setMesas] = useState(() => {
    const saved = localStorage.getItem("mesas")
    return saved
      ? JSON.parse(saved)
      : Array.from({ length: 12 }, (_, i) => ({ id: i + 1, pedidos: [] }))
  })

  const [posicoes, setPosicoes] = useState(() => {
    const saved = localStorage.getItem("posicoes")
    return saved ? JSON.parse(saved) : gerarPosicoesIniciais(12)
  })

  const [vendas, setVendas] = useState(() => {
    const saved = localStorage.getItem("vendas")
    return saved ? JSON.parse(saved) : []
  })

  const [cardapio, setCardapio] = useState(() => {
    const saved = localStorage.getItem("cardapio")
    return saved ? JSON.parse(saved) : base
  })

  const [mesaSelecionada, setMesaSelecionada] = useState(null)
  const [modalCardapioAberto, setModalCardapioAberto] = useState(false)
  const [modalPedidoAberto, setModalPedidoAberto] = useState(false)
  const [categoriaAtiva, setCategoriaAtiva] = useState("entrada")
  const [valorPago, setValorPago] = useState("")
  const [modoArrumacao, setModoArrumacao] = useState(false)

  const [novoNome, setNovoNome] = useState("")
  const [novoPreco, setNovoPreco] = useState("")
  const [novaCategoria, setNovaCategoria] = useState("prato")
  const [itemEditando, setItemEditando] = useState(null)

  // Drag state
  const draggingId = useRef(null)
  const dragOffset = useRef({ x: 0, y: 0 })
  const mapaRef = useRef(null)

  useEffect(() => { localStorage.setItem("mesas", JSON.stringify(mesas)) }, [mesas])
  useEffect(() => { localStorage.setItem("vendas", JSON.stringify(vendas)) }, [vendas])
  useEffect(() => { localStorage.setItem("posicoes", JSON.stringify(posicoes)) }, [posicoes])
  useEffect(() => { localStorage.setItem("cardapio", JSON.stringify(cardapio)) }, [cardapio])

  const mesaAtual = mesas.find(m => m.id === mesaSelecionada)

 function adicionarPedido(item) {
  setMesas(mesas.map(m => {
    if (m.id !== mesaSelecionada) return m

    const itemExistente = m.pedidos.find(p => p.id === item.id)

    if (itemExistente) {
      return {
        ...m,
        pedidos: m.pedidos.map(p =>
          p.id === item.id
            ? { ...p, quantidade: p.quantidade + 1 }
            : p
        )
      }
    }

    return {
      ...m,
      pedidos: [...m.pedidos, { ...item, quantidade: 1 }]
    }
  }))
}

function removerPedido(index) {
  setMesas(mesas.map(m => {
    if (m.id !== mesaSelecionada) return m

    const item = m.pedidos[index]

    if (item.quantidade > 1) {
      return {
        ...m,
        pedidos: m.pedidos.map((p, i) =>
          i === index
            ? { ...p, quantidade: p.quantidade - 1 }
            : p
        )
      }
    }

    return {
      ...m,
      pedidos: m.pedidos.filter((_, i) => i !== index)
    }
  }))
}

  function fecharConta() {
    if (!mesaSelecionada) return
    const total = calcularTotal(mesaAtual.pedidos)
    const pago = parseFloat(valorPago)
    if (isNaN(pago)) { alert("Insere um valor pago válido"); return }

    setVendas([...vendas, {
      id: Date.now(), mesa: mesaSelecionada, total, pago,
      troco: pago - total, data: new Date().toISOString()
    }])
    setMesas(mesas.map(m => m.id === mesaSelecionada ? { ...m, pedidos: [] } : m))
    setMesaSelecionada(null)
    setValorPago("")
  }

function calcularTotal(pedidos) {
  return pedidos.reduce(
    (total, item) => total + item.preco * item.quantidade,
    0
  )
}

function salvarItem() {
  if (!novoNome || !novoPreco) {
    alert("Preenche os campos")
    return
  }

  if (itemEditando) {
    // ✏️ EDITAR
    setCardapio(cardapio.map(item =>
      item.id === itemEditando.id
        ? {
            ...item,
            nome: novoNome,
            preco: parseFloat(novoPreco),
            categoria: novaCategoria
          }
        : item
    ))
  } else {
    // ➕ CRIAR
    const novoItem = {
      id: Date.now(),
      nome: novoNome,
      preco: parseFloat(novoPreco),
      categoria: novaCategoria
    }

    setCardapio([...cardapio, novoItem])
  }

  // limpar form
  setNovoNome("")
  setNovoPreco("")
  setNovaCategoria("prato")
  setItemEditando(null)
}

function apagarItem(id) {
  if (!window.confirm("Apagar este item?")) return
  setCardapio(cardapio.filter(item => item.id !== id))
}

function editarItem(item) {
  setNovoNome(item.nome)
  setNovoPreco(item.preco)
  setNovaCategoria(item.categoria)
  setItemEditando(item)
}

  // --- DRAG AND DROP ---
  function onMouseDown(e, mesaId) {
    if (!modoArrumacao) return
    e.preventDefault()
    draggingId.current = mesaId
    const idx = mesas.findIndex(m => m.id === mesaId)
    const rect = mapaRef.current.getBoundingClientRect()
    dragOffset.current = {
      x: e.clientX - rect.left - posicoes[idx].x,
      y: e.clientY - rect.top - posicoes[idx].y
    }

    function onMouseMove(ev) {
      if (draggingId.current === null) return
      const r = mapaRef.current.getBoundingClientRect()
      const novaX = Math.max(0, Math.min(ev.clientX - r.left - dragOffset.current.x, r.width - 140))
      const novaY = Math.max(0, Math.min(ev.clientY - r.top - dragOffset.current.y, r.height - 120))
      setPosicoes(prev => prev.map((p, i) =>
        i === mesas.findIndex(m => m.id === draggingId.current) ? { x: novaX, y: novaY } : p
      ))
    }

    function onMouseUp() {
      draggingId.current = null
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("mouseup", onMouseUp)
    }

    window.addEventListener("mousemove", onMouseMove)
    window.addEventListener("mouseup", onMouseUp)
  }

  // Touch support
  function onTouchStart(e, mesaId) {
    if (!modoArrumacao) return
    draggingId.current = mesaId
    const touch = e.touches[0]
    const idx = mesaId - 1
    const rect = mapaRef.current.getBoundingClientRect()
    dragOffset.current = {
      x: touch.clientX - rect.left - posicoes[idx].x,
      y: touch.clientY - rect.top - posicoes[idx].y
    }
  }

  function onTouchMove(e) {
    if (draggingId.current === null || !modoArrumacao) return
    e.preventDefault()
    const touch = e.touches[0]
    const r = mapaRef.current.getBoundingClientRect()
    const novaX = Math.max(0, Math.min(touch.clientX - r.left - dragOffset.current.x, r.width - 140))
    const novaY = Math.max(0, Math.min(touch.clientY - r.top - dragOffset.current.y, r.height - 120))
    setPosicoes(prev => prev.map((p, i) =>
      i === draggingId.current - 1 ? { x: novaX, y: novaY } : p
    ))
  }

  function onTouchEnd() {
    draggingId.current = null
  }

  function resetarPosicoes() {
    setPosicoes(gerarPosicoesIniciais(mesas.length))
  }

  // Dashboard
  const hoje = new Date()
  const totalDia = vendas.filter(v => new Date(v.data).toDateString() === hoje.toDateString()).reduce((t, v) => t + v.total, 0)
  const totalSemana = vendas.filter(v => (hoje - new Date(v.data)) / 86400000 <= 7).reduce((t, v) => t + v.total, 0)
  const totalMes = vendas.filter(v => { const d = new Date(v.data); return d.getMonth() === hoje.getMonth() && d.getFullYear() === hoje.getFullYear() }).reduce((t, v) => t + v.total, 0)

  const itensFiltrados = cardapio.filter(item => item.categoria === categoriaAtiva)

  return (
    <div className="container">
      <h1 className="title">🍽️ Sistema Restaurante</h1>

      {/* DASHBOARD */}
      <div className="dashboard">
        <h2>📊 Dashboard</h2>
        <div className="dashboard-grid">
          <div className="dashboard-card"><span>Hoje</span><strong>€{totalDia.toFixed(2)}</strong></div>
          <div className="dashboard-card"><span>Semana</span><strong>€{totalSemana.toFixed(2)}</strong></div>
          <div className="dashboard-card"><span>Mês</span><strong>€{totalMes.toFixed(2)}</strong></div>
          <div className="dashboard-card"><span>Vendas</span><strong>{vendas.length}</strong></div>
        </div>
      </div>

      {/* CONTROLO DE MODO */}
      {!mesaSelecionada && (
        <div className="modo-controlo">
          <button
            className={`btn-modo ${modoArrumacao ? "btn-modo--ativo" : ""}`}
            onClick={() => setModoArrumacao(v => !v)}
          >
            {modoArrumacao ? "✅ Guardar Arrumação" : "🪑 Arranjar Mesas"}
          </button>
          <button
            className="btn-modo"
            onClick={() => setModalCardapioAberto(true)}
          >
            📋 Cardápio
          </button>
          {modoArrumacao && (
            <button className="btn-modo btn-modo--reset" onClick={resetarPosicoes}>
              🔄 Repor Grelha
            </button>
          )}
        </div>
      )}

      {/* MAPA / MESA VIEW */}
      {!mesaSelecionada ? (
        <div
          className={`mapa-restaurante ${modoArrumacao ? "mapa--modo-arrumacao" : ""}`}
          ref={mapaRef}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Decoração do mapa */}
          {modoArrumacao && (
            <div className="mapa-dica">
              🖱️ Arrasta as mesas para a posição desejada
            </div>
          )}
          <div className="mapa-grid-lines" />

          {mesas.map((mesa, idx) => {
            const ocupada = mesa.pedidos.length > 0
            const pos = posicoes[idx] || { x: 0, y: 0 }
            return (
              <div
                key={mesa.id}
                className={`mesa-chip ${ocupada ? "mesa-chip--ocupada" : "mesa-chip--livre"} ${modoArrumacao ? "mesa-chip--arrastavel" : ""}`}
                style={{ left: pos.x, top: pos.y }}
                onMouseDown={e => onMouseDown(e, mesa.id)}
                onTouchStart={e => onTouchStart(e, mesa.id)}
                onClick={() => { if (!modoArrumacao) setMesaSelecionada(mesa.id) }}
              >
                <div className="mesa-chip-numero">Mesa {mesa.id}</div>
                <div className={`mesa-chip-status ${ocupada ? "status--ocupada" : "status--livre"}`}>
                  {ocupada ? `${mesa.pedidos.length} item${mesa.pedidos.length > 1 ? "s" : ""}` : "Livre"}
                </div>
                {ocupada && (
                  <div className="mesa-chip-total">
                    €{calcularTotal(mesa.pedidos).toFixed(2)}
                  </div>
                )}
                {modoArrumacao && <div className="drag-handle">⠿</div>}
              </div>
            )
          })}
        </div>
      ) : (
        <MesaView
          mesa={mesaAtual}
          onBack={() => setMesaSelecionada(null)}
          onAdd={() => setModalPedidoAberto(true)}
          onRemove={removerPedido}
          onFecharConta={fecharConta}
          calcularTotal={calcularTotal}
          valorPago={valorPago}
          setValorPago={setValorPago}
        />
      )}

      {/* MODAL CARDÁPIO - GERENCIAR */}
      {modalCardapioAberto && (
        <Modal onClose={() => setModalCardapioAberto(false)}>
          <h2>📋 Gerenciar Cardápio</h2>
          <div className="tabs">
            {categorias.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategoriaAtiva(cat.id)}
                className={`tab ${categoriaAtiva === cat.id ? "active" : ""}`}
              >
                {cat.emoji} {cat.nome}
              </button>
            ))}
          </div>
          {itensFiltrados.map(item => (
            <div key={item.id} className="modal-item-row">
              <button
                disabled
                className="btn btn-primary"
                style={{ opacity: 0.7, cursor: "default" }}
              >
                {item.nome} - €{item.preco}
              </button>

              <button onClick={() => editarItem(item)} style={{ background: "#3498db" }}>✏️</button>
              <button onClick={() => apagarItem(item.id)} style={{ background: "#e74c3c" }}>🗑️</button>
            </div>
          ))}

          <hr />

          <h3>➕ Novo Item</h3>

          <input
            placeholder="Nome"
            value={novoNome}
            onChange={(e) => setNovoNome(e.target.value)}
          />

          <input
            placeholder="Preço"
            type="number"
            value={novoPreco}
            onChange={(e) => setNovoPreco(e.target.value)}
          />

          <select
            value={novaCategoria}
            onChange={(e) => setNovaCategoria(e.target.value)}
          >
            {categorias.map(c => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>

          <button className="btn btn-primary" onClick={salvarItem} style={{ width: "100%", padding: "12px" }}>
            {itemEditando ? "Atualizar Item" : "Guardar Item"}
          </button>
        </Modal>
      )}

      {/* MODAL PEDIDO - ADICIONAR ITENS À MESA */}
      {modalPedidoAberto && (
        <Modal onClose={() => setModalPedidoAberto(false)}>
          <h2>🍽️ Adicionar ao Pedido</h2>
          <div className="tabs">
            {categorias.map(cat => (
              <button
                key={cat.id}
                onClick={() => setCategoriaAtiva(cat.id)}
                className={`tab ${categoriaAtiva === cat.id ? "active" : ""}`}
              >
                {cat.emoji} {cat.nome}
              </button>
            ))}
          </div>
          {itensFiltrados.map(item => (
            <button
              key={item.id}
              onClick={() => {
                adicionarPedido(item)
              }}
              className="btn btn-primary"
              style={{ display: "block", width: "100%", marginBottom: 10, padding: "12px" }}
            >
              {item.nome} - €{item.preco}
            </button>
          ))}
        </Modal>
      )}
    </div>
  )
}

export default App
