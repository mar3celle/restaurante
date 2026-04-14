function PedidoItem({ pedido, index, onRemover }) {
  return (
    <div style={styles.pedidoItem}>
      <span>
        {pedido.nome} - €{pedido.preco}
      </span>
      <button
        onClick={() => onRemover(index)}
        style={styles.removeBtn}
      >
        ❌
      </button>
    </div>
  )
}

const styles = {
  pedidoItem: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 5,
    background: "#eee",
    padding: 5,
    borderRadius: 5
  },
  removeBtn: {
    background: "red",
    color: "white",
    border: "none",
    cursor: "pointer"
  }
}

export default PedidoItem
