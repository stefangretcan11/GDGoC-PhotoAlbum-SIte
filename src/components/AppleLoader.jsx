import './AppleLoader.css';

export default function AppleLoader({ size = "large" }) {
  return (
    <div className={`apple-loader ${size}`}>
      {[...Array(12)].map((_, i) => (
        <div key={i} className="apple-loader-tick" />
      ))}
    </div>
  );
}
