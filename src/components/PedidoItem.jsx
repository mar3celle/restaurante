function PedidoItem({ pedido, onRemove }) {
  return (
    <div className="pedido-item">
      <span>{pedido.nome} - €{pedido.preco}</span>
      <button className="btn btn-danger" onClick={onRemove}>
        ❌
      </button>
    </div>
  )
}

export default PedidoItem
