import PedidoItem from "./PedidoItem"

function MesaView({ mesa, onVoltar, onAbrirModal, onRemoverPedido, onFecharConta }) {
  const total = mesa.pedidos.reduce((acc, item) => acc + item.preco, 0)

  return (
    <div style={styles.mesaView}>
      <button onClick={onVoltar}>⬅ Voltar</button>

      <h2>Mesa {mesa.id}</h2>

      <div style={styles.pedidosBox}>
        {mesa.pedidos.length === 0 && <p>Sem pedidos</p>}

        {mesa.pedidos.map((pedido, index) => (
          <PedidoItem
            key={index}
            pedido={pedido}
            index={index}
            onRemover={onRemoverPedido}
          />
        ))}
      </div>

      <h3>Total: €{total}</h3>

      <div style={{ marginTop: 10 }}>
        <button onClick={onAbrirModal} style={styles.addBtn}>
          ➕ Adicionar
        </button>

        <button onClick={onFecharConta} style={styles.fecharBtn}>
          💰 Fechar Conta
        </button>
      </div>
    </div>
  )
}

const styles = {
  mesaView: {
    maxWidth: 400,
    margin: "0 auto",
    background: "white",
    padding: 20,
    borderRadius: 10
  },
  pedidosBox: {
    marginTop: 10
  },
  addBtn: {
    marginRight: 10,
    padding: 10
  },
  fecharBtn: {
    background: "green",
    color: "white",
    padding: 10,
    border: "none"
  }
}

export default MesaView
