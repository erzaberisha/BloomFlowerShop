function FlowerItem({ flower, selected, toggleFlower }) {
  return (
    <div
      className={"flower-item " + (selected ? "selected" : "")}
      onClick={() => toggleFlower(flower.id)}
    >
      <img src={flower.src} alt={flower.name} className="flower-img" />
      <div className="flower-price">€{flower.price.toFixed(2)}</div>
    </div>
  );
}

function FlowerList({ flowers, selectedFlowers, toggleFlower }) {
  return (
    <div className="flowers">
      {flowers.map((f) => (
        <FlowerItem
          key={f.id}
          flower={f}
          selected={selectedFlowers.includes(f.id)}
          toggleFlower={toggleFlower}
        />
      ))}
    </div>
  );
}

function App() {
  const flowers = [
    { id: "rose", name: "Rose", src: "../pic/Onerose.jpg", price: 1.2 },
    { id: "tulip", name: "Tulip", src: "../pic/Onetulip.jpg", price: 0.9 },
    { id: "lily", name: "Lily", src: "../pic/Onelily.jpg", price: 1.4 },
  ];

  const [selected, setSelected] = React.useState([]);
  const [wrap, setWrap] = React.useState("classic");
  const [ribbon, setRibbon] = React.useState("none");
  const [quantity, setQuantity] = React.useState(1);


  const [orderList, setOrderList] = React.useState(() => {
    try {
      const saved = localStorage.getItem("orderList");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  React.useEffect(() => {
    localStorage.setItem("orderList", JSON.stringify(orderList));
  }, [orderList]);

  const toggleFlower = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const wrapCost = wrap === "classic" ? 0 : wrap === "kraft" ? 1 : 3;
  const ribbonCost = ribbon === "none" ? 0 : ribbon === "ivory" ? 0.5 : 1;
  const subtotal = selected.reduce((sum, id) => {
    const f = flowers.find((x) => x.id === id);
    return sum + (f ? f.price : 0);
  }, 0);
  const total = (subtotal + wrapCost + ribbonCost) * quantity;

  const addToOrder = () => {
    if (selected.length === 0) return alert("Select at least one flower!");
    const newItem = {
      id: Date.now(),
      flowers: selected.map((id) => flowers.find((f) => f.id === id)),
      wrap,
      ribbon,
      quantity,
      total,
    };
    setOrderList((prev) => [...prev, newItem]);
    setSelected([]);
    setWrap("classic");
    setRibbon("none");
    setQuantity(1);
  };

  const checkout = () => {
    if (orderList.length === 0) return alert("Your order is empty!");
    const grandTotal = orderList.reduce((sum, item) => sum + item.total, 0);
    alert("Thank you! Your order total is €" + grandTotal.toFixed(2));
    setOrderList([]);
  };

  return (
    <div>
      <FlowerList
        flowers={flowers}
        selectedFlowers={selected}
        toggleFlower={toggleFlower}
      />

      <section className="extras">
        <h3>Extras & Quantity</h3>
        <label>Wrap:</label>
        <select value={wrap} onChange={(e) => setWrap(e.target.value)}>
          <option value="classic">Classic (+€0)</option>
          <option value="kraft">Kraft (+€1)</option>
          <option value="premium">Premium (+€3)</option>
        </select>

        <label>Ribbon:</label>
        <select value={ribbon} onChange={(e) => setRibbon(e.target.value)}>
          <option value="none">None (+€0)</option>
          <option value="ivory">Ivory (+€0.5)</option>
          <option value="gold">Gold (+€1)</option>
        </select>

        <label>Quantity:</label>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
        />

        <button onClick={addToOrder} className="btn primary">
          Add to Order
        </button>
      </section>

      <section className="order">
        <h3>Your Order</h3>
        {orderList.length === 0 ? (
          <p>Your order is empty</p>
        ) : (
          orderList.map((item) => (
            <div key={item.id} className="order-item">
              <div className="order-flowers">
                {item.flowers.map((f) => (
                  <img
                    key={f.id}
                    src={f.src}
                    alt={f.name}
                    className="flower-img-preview"
                  />
                ))}
              </div>
              <div>
                Wrap: {item.wrap}, Ribbon: {item.ribbon}, Qty: {item.quantity},
                Total: €{item.total.toFixed(2)}
              </div>
            </div>
          ))
        )}
        <button onClick={checkout} className="btn success">
          Checkout
        </button>
      </section>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("flowerList")).render(<App />);
