import { useEffect, useState } from "react";

export function Counter() {
   const [count, setCount] = useState(0); // count is the state the current value, setCount is the update
   const [history, setHistory] = useState<number[]>([0]); //State to storehistory of all count of all values initailly empty array
   const [step, setStep] = useState(1); // State to store the step value for increment/decrement.default is 1
   const [saved, setSaved] = useState(false);

   // ------------ RETRIEVE ON MOUNT ----------------
   useEffect(() => {
      const savedCount = localStorage.getItem("count");
      if (savedCount !== null) {
         setCount(Number(savedCount)); // updates count
         setHistory([Number(savedCount)]); // updates history
      }
   }, []); // empty dependency array -> runs only once on mount

   // ---------------- INCREMENT ----------------
   // Increases count by the current step value- (step is a variable)
   // Uses previous state to ensure correct updates
   const increment = () => {
      setCount((prevCount) => prevCount + step);
   };

   // ---------------- DECREMENT ----------------
   // Decreases count by the current step value
   const decrement = () => {
      setCount((prevCount) => prevCount - step);
   };

   // ---------------- HISTORY---------------
   // Runs every time 'count' changes
   // Adds the new count value to the history array
   useEffect(() => {
      setHistory((prev) => {
         if (prev[prev.length - 1] === count) return prev;
         return [...prev, count];
      });
   }, [count]);

   // ---------------- AUTO-SAVE (LOCAL STORAGE) ----------------
   // Saves count to localStorage after 300ms
   // Cleanup prevents overlapping saves

   useEffect(() => {
      setSaved(false);
      const timer = setTimeout(() => {
         localStorage.setItem("count", count.toString());
         setSaved(true);
      });
      // Cleanup function clears previous timer if count changes again
      return () => clearTimeout(timer);
   }, [count]); //runs whenever the count changes

   // ---------------- KEYBOARD SUPPORT ----------------
   // Adds keyboard listeners for ArrowUp and ArrowDown

   useEffect(() => {
      const handleKey = (e: KeyboardEvent) => {
         if (e.key === "ArrowUp") increment();
         if (e.key === "ArrowDown") decrement();
      };
      //Attach Keyboard listners
      document.addEventListener("keydown", handleKey);
      // Cleanup removes listener when component unmounts
      return () => document.removeEventListener("keydown", handleKey);
   }, [step]); // Updates handler when step value changes

   // ---------------- RESET ----------------
   // Resets count to 0 and clears history
   const reset = () => {
      setCount(0);
      setHistory([]);
   };

   // ---------------- UI RENDERING ----------------
   return (
      <div>
         {/* Display current count */}
         <h2>Current Count: {count}</h2>
         {/* Counter buttons */}
         <button onClick={decrement}>Decrement</button>
         <button onClick={increment}>Increment</button>
         <button
            onClick={reset}
            style={{ backgroundColor: "red", color: "white" }}>
            Reset
         </button>

         {/* Step input */}
         <div>
            Step Value:
            <input
               type="text"
               value={step}
               onChange={(event) => setStep(Number(event.target.value))}
            />
         </div>
         {/* <p>Step Value: {step}</p>*/}
         {saved && <p>Changes saved.</p>}
         <p>Count Hisory</p>

         {/* History display */}
         {/*key helps React track list items efficiently*/}
         <ul>
            {history.map((h, i) => (
               <li key={i}>{h}</li>
            ))}
         </ul>

         <p>Use ArrowUp to increment and ArrowDown to decrement.</p>
      </div>
   );
}
