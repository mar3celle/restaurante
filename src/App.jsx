import { useState } from "react"

function App() {

  // 🔹 ESTADO DAS MESAS
  const [mesas, setMesas] = useState([
    { id: 1, pedidos: [] },
    { id: 2, pedidos: [] },         
   { id: 3, pedidos: [] },
   { id: 4, pedidos: [] },
   { id: 5, pedidos: [] },
   { id: 6, pedidos: [] },
   { id: 7, pedidos: [] },
   { id: 8, pedidos: [] },

    { id: 3, pedidos: [] }
  ])

  // 🔹 MESA SELECIONADA (ID)
  const [mesaSelecionada, setMesaSelecionada] = useState(null)

  // 🔹 CONTROLE DO MODAL
  const [modalAberto, setModalAberto] = useState(false)

  // 🔹 CARDÁPIO
  const cardapio = [
    { id: 1, nome: "Hambúrguer", preco: 10 },
    { id: 2, nome: "Batata Frita", preco: 5 },
    { id: 3, nome: "Refrigerante", preco: 4 },
    { id: 4, nome: "Sorvete", preco: 6 }
  ]

  // 🔹 ENCONTRAR MESA ATUAL
  const mesaAtual = mesas.find(m => m.id === mesaSelecionada)

  // 🔹 ADICIONAR PEDIDO
  function adicionarPedido(item) {
    const novasMesas = mesas.map((mesa) => {
      if (mesa.id === mesaSelecionada) {
        return {
          ...mesa,
          pedidos: [...mesa.pedidos, item]
        }
      }
      return mesa
    })

    setMesas(novasMesas)
  }

  // 🔹 CALCULAR TOTAL
  function calcularTotal(pedidos) {
    return pedidos.reduce((total, item) => total + item.preco, 0)
  }

  return (
    <div style={{ padding: 20, fontFamily: "Arial" }}>
      <h1>🍽️ Restaurante</h1>

      {/* 🔹 TELA DE MESAS */}
      {!mesaSelecionada ? (
        <div>
          <h2>Selecione uma mesa</h2>

          {mesas.map((mesa) => (
            <button
              key={mesa.id}
              onClick={() => setMesaSelecionada(mesa.id)}
              style={{
                margin: 10,
                padding: 20,
                fontSize: 18,
                cursor: "pointer"
              }}
            >
              Mesa {mesa.id}
            </button>
          ))}
        </div>
      ) : (
        /* 🔹 TELA DA MESA */
        <div>
          <button onClick={() => setMesaSelecionada(null)}>
            ⬅ Voltar
          </button>

          <h2>Mesa {mesaAtual.id}</h2>

          <h3>Pedidos</h3>

          {mesaAtual.pedidos.length === 0 && <p>Nenhum pedido ainda</p>}

          <ul>
            {mesaAtual.pedidos.map((pedido, index) => (
              <li key={index}>
                {pedido.nome} - €{pedido.preco}
              </li>
            ))}
          </ul>

          <h3>Total: €{calcularTotal(mesaAtual.pedidos)}</h3>

          <button
            onClick={() => setModalAberto(true)}
            style={{ marginTop: 10, padding: 10 }}
          >
            ➕ Adicionar Item
          </button>
        </div>
      )}

      {/* 🔥 MODAL */}
      {modalAberto && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h2>Cardápio</h2>

            {cardapio.map((item) => (
              <div key={item.id} style={{ margin: 10 }}>
                <button
                  onClick={() => {
                    adicionarPedido(item)
                  }}
                >
                  {item.nome} - €{item.preco}
                </button>
              </div>
            ))}

            <button onClick={() => setModalAberto(false)}>
              ❌ Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// 🔹 ESTILOS DO MODAL
const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  modal: {
    background: "white",
    padding: 20,
    borderRadius: 10,
    minWidth: 300
  }
}

export default App