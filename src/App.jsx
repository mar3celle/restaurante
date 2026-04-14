import { useState, useEffect } from "react"
import MesaCard from "./components/MesaCard"
import MesaView from "./components/MesaView"
import Modal from "./components/Modal"
import { cardapio } from "./data/cardapio"

function App() {

  // 🔹 ESTADO DAS MESAS (com LocalStorage)
  const [mesas, setMesas] = useState(() => {
    const saved = localStorage.getItem("mesas")
    return saved
      ? JSON.parse(saved)
      : [
          { id: 1, pedidos: [] },
          { id: 2, pedidos: [] },
          { id: 3, pedidos: [] }
        ]
  })

  const [mesaSelecionada, setMesaSelecionada] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)

  // 🔥 NOVO: categoria ativa
  const [categoriaAtiva, setCategoriaAtiva] = useState("entrada")

  // 🔹 salvar no localStorage
  useEffect(() => {
    localStorage.setItem("mesas", JSON.stringify(mesas))
  }, [mesas])

  const mesaAtual = mesas.find(m => m.id === mesaSelecionada)

  // 🔹 adicionar pedido
  function adicionarPedido(item) {
    setMesas(mesas.map(m =>
      m.id === mesaSelecionada
        ? { ...m, pedidos: [...m.pedidos, item] }
        : m
    ))
  }

  // 🔹 remover pedido
  function removerPedido(index) {
    setMesas(mesas.map(m =>
      m.id === mesaSelecionada
        ? { ...m, pedidos: m.pedidos.filter((_, i) => i !== index) }
        : m
    ))
  }

  // 🔹 fechar conta
  function fecharConta() {
    if (!window.confirm("Fechar conta?")) return

    setMesas(mesas.map(m =>
      m.id === mesaSelecionada
        ? { ...m, pedidos: [] }
        : m
    ))

    setMesaSelecionada(null)
  }

  // 🔹 total
  function calcularTotal(pedidos) {
    return pedidos.reduce((t, i) => t + i.preco, 0)
  }

  // 🔥 NOVO: filtrar por categoria
  const itensFiltrados = cardapio.filter(
    item => item.categoria === categoriaAtiva
  )

  return (
    <div style={{ padding: 20 }}>
      <h1>🍽️ Restaurante</h1>

      {!mesaSelecionada ? (
        <div style={{ display: "flex", gap: 10 }}>
          {mesas.map(mesa => (
            <MesaCard
              key={mesa.id}
              mesa={mesa}
              onSelect={setMesaSelecionada}
            />
          ))}
        </div>
      ) : (
        <MesaView
          mesa={mesaAtual}
          onBack={() => setMesaSelecionada(null)}
          onAdd={() => setModalAberto(true)}
          onRemove={removerPedido}
          onFecharConta={fecharConta}
          calcularTotal={calcularTotal}
        />
      )}

      {/* 🔥 MODAL COM ABAS */}
      {modalAberto && (
        <Modal onClose={() => setModalAberto(false)}>
          <h2>Cardápio</h2>

          {/* 🔹 ABAS */}
          <div style={{ marginBottom: 10 }}>
            <button onClick={() => setCategoriaAtiva("entrada")}>
              🍟 Entradas
            </button>

            <button onClick={() => setCategoriaAtiva("prato")}>
              🍔 Pratos
            </button>

            <button onClick={() => setCategoriaAtiva("bebida")}>
              🥤 Bebidas
            </button>

            <button onClick={() => setCategoriaAtiva("sobremesa")}>
              🍰 Sobremesas
            </button>
          </div>

          {/* 🔹 ITENS FILTRADOS */}
          {itensFiltrados.map(item => (
            <button
              key={item.id}
              onClick={() => adicionarPedido(item)}
              style={{
                display: "block",
                marginBottom: 5,
                width: "100%"
              }}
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