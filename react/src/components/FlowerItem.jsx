export default function FlowerItem({ flower, selected, toggleFlower }) {
  return (
    <div
      className={"flower " + (selected ? "selected" : "")}
      onClick={() => toggleFlower(flower.id)}
    >
      <img src={flower.src} alt={flower.name} className="flower-img" />
    </div>
  );
}
