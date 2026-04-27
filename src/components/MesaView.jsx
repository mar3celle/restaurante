import PedidoItem from "./PedidoItem"

function MesaView({
  mesa,
  onBack,
  onAdd,
  onRemove,
  onFecharConta,
  calcularTotal,
  valorPago,
  setValorPago
}) {
  const total = calcularTotal(mesa.pedidos)
  const pago = parseFloat(valorPago || 0)
  const troco = pago - total

  return (
    <div className="mesa-view">
      <button className="btn" onClick={onBack}>⬅ Voltar</button>

      <h2>Mesa {mesa.id}</h2>

      {mesa.pedidos.length === 0 && <p>Sem pedidos</p>}

      {mesa.pedidos.map((pedido, index) => (
        <PedidoItem
          key={index}
          pedido={pedido}
          onRemove={() => onRemove(index)}
        />
      ))}

      <h3 style={{ marginTop: 20 }}>💰 Total: €{total}</h3>

      <input
        className="input-pago"
        type="number"
        placeholder="Valor pago (€)"
        value={valorPago}
        onChange={(e) => setValorPago(e.target.value)}
      />

      {valorPago && (
        <p className={`troco ${troco < 0 ? "troco--insuficiente" : "troco--ok"}`}>
          {troco >= 0
            ? `Troco: €${troco.toFixed(2)}`
            : `Falta: €${Math.abs(troco).toFixed(2)}`}
        </p>
      )}

      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        <button className="btn btn-primary" onClick={onAdd}>
          ➕ Adicionar
        </button>

        <button className="btn btn-dark" onClick={onFecharConta}>
          💰 Fechar Conta
        </button>
      </div>
    </div>
    
  )
}

export default MesaView
