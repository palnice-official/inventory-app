import InventoryTracker from './inventoryTracker';
import './App.css';

// Mocking window.storage since it's used in inventoryTracker.jsx
if (!window.storage) {
  window.storage = {
    get: async (key) => {
      const val = localStorage.getItem(key);
      return val ? { value: val } : null;
    },
    set: async (key, value) => {
      localStorage.setItem(key, value);
    }
  };
}

function App() {
  return (
    <div className="App">
      <InventoryTracker />
    </div>
  );
}

export default App;
