import FlowerItem from './FlowerItem.jsx';
export default function FlowerList({ flowers, selectedFlowers, toggleFlower }) {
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
