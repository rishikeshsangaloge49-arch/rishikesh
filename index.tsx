import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";

const App = () => {
    type Vehicle = 'BIKE' | 'AUTO' | 'CAR';
    type AppState = 'BOOKING' | 'CONFIRMING' | 'SEARCHING' | 'IN_PROGRESS' | 'COMPLETED';

    const [appState, setAppState] = useState<AppState>('BOOKING');
    const [pickup, setPickup] = useState('Basavakalyan Fort');
    const [dropoff, setDropoff] = useState('Anubhava Mantapa');
    const [selectedVehicle, setSelectedVehicle] = useState<Vehicle>('AUTO');
    const [fare, setFare] = useState<number | null>(null);
    const [driver, setDriver] = useState<{ name: string; vehicle: string; plate: string; eta: number } | null>(null);

    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [suggestionsLoading, setSuggestionsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const isFormValid = pickup.trim() !== '' && dropoff.trim() !== '';

    const handleFindRide = () => {
        if (!isFormValid) return;
        // Simulate fare calculation
        const randomFare = Math.floor(Math.random() * (250 - 50 + 1)) + 50;
        setFare(randomFare);
        setAppState('CONFIRMING');
    };

    const handleConfirmBooking = () => {
        setAppState('SEARCHING');
        setTimeout(() => {
            // Simulate finding a driver
            const drivers = [
                { name: 'Raju', vehicle: 'Bajaj Pulsar', plate: 'KA38 E 1234' },
                { name: 'Santosh', vehicle: 'TVS Auto Rickshaw', plate: 'KA38 R 5678' },
                { name: 'Prakash', vehicle: 'Maruti Swift', plate: 'KA38 C 9101' },
            ];
            const randomDriver = drivers[Math.floor(Math.random() * drivers.length)];
            const randomEta = Math.floor(Math.random() * 5) + 2;
            setDriver({ ...randomDriver, eta: randomEta });
            setAppState('IN_PROGRESS');
        }, 3000);
    };

    const handleCancel = () => {
        setAppState('BOOKING');
        setFare(null);
        setDriver(null);
    };
    
    const fetchSuggestions = async () => {
        setSuggestionsLoading(true);
        setError(null);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: "Suggest 3 popular places to visit in Basavakalyan, Bidar district, Karnataka. Include a short one-sentence description.",
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                description: { type: Type.STRING }
                            },
                            required: ["name", "description"]
                        }
                    }
                }
            });
            const parsedSuggestions = JSON.parse(response.text);
            setSuggestions(parsedSuggestions);
        } catch (err) {
            console.error("Error fetching suggestions:", err);
            setError("Couldn't fetch suggestions. Please try again.");
        } finally {
            setSuggestionsLoading(false);
        }
    };


    const renderBookingForm = () => (
        <>
            <div className="input-group">
                <label htmlFor="pickup">Pickup Location</label>
                <div className="input-wrapper">
                     <span className="input-icon">📍</span>
                    <input
                        id="pickup"
                        className="input-field"
                        type="text"
                        value={pickup}
                        onChange={(e) => setPickup(e.target.value)}
                        placeholder="Enter pickup location"
                    />
                </div>
            </div>
            <div className="input-group">
                <label htmlFor="dropoff">Drop-off Location</label>
                 <div className="input-wrapper">
                    <span className="input-icon">🏁</span>
                    <input
                        id="dropoff"
                        className="input-field"
                        type="text"
                        value={dropoff}
                        onChange={(e) => setDropoff(e.target.value)}
                        placeholder="Enter drop-off location"
                    />
                </div>
            </div>

            <div className="vehicle-selector">
                {(['BIKE', 'AUTO', 'CAR'] as Vehicle[]).map(vehicle => (
                    <div
                        key={vehicle}
                        className={`vehicle-option ${selectedVehicle === vehicle ? 'selected' : ''}`}
                        onClick={() => setSelectedVehicle(vehicle)}
                        role="button"
                        aria-pressed={selectedVehicle === vehicle}
                    >
                        <div className="icon">{vehicle === 'BIKE' ? '🏍️' : vehicle === 'AUTO' ? '🛺' : '🚗'}</div>
                        <div>{vehicle}</div>
                    </div>
                ))}
            </div>

            <button className="btn btn-primary" onClick={handleFindRide} disabled={!isFormValid}>
                Find Ride
            </button>
            
            <div style={{textAlign: 'center'}}>
                <button className="suggestion-btn" onClick={fetchSuggestions} disabled={suggestionsLoading}>
                    {suggestionsLoading ? 'Thinking...' : '💡 Suggest a Place'}
                </button>
                {error && <p style={{color: 'var(--error-color)', marginTop: '0.5rem'}}>{error}</p>}
                {suggestions.length > 0 && (
                    <ul className="suggestion-list">
                        {suggestions.map((s, i) => (
                           <li key={i} onClick={() => setDropoff(s.name)}>
                               <strong>{s.name}</strong>: {s.description}
                           </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );

    const renderConfirmation = () => (
        <div className="fare-details">
            <h3>Estimated Fare</h3>
            <p>₹{fare}</p>
            <button className="btn btn-primary" onClick={handleConfirmBooking}>Confirm Booking</button>
            <button className="btn btn-secondary" onClick={handleCancel}>Cancel</button>
        </div>
    );

    const renderSearching = () => (
        <div className="loader">
            <h2>Finding your ride...</h2>
            <p>Please wait while we connect you with a nearby driver.</p>
        </div>
    );

    const renderInProgress = () => (
        <div className="ride-status">
            <h2>Driver on the way!</h2>
            {driver && <>
                <p>{driver.name} is arriving in {driver.eta} mins.</p>
                <p className="vehicle-info">{driver.vehicle} - {driver.plate}</p>
            </>}
             <button className="btn btn-secondary" onClick={handleCancel}>Cancel Ride</button>
        </div>
    );
    
    const renderContent = () => {
        switch(appState) {
            case 'BOOKING': return renderBookingForm();
            case 'CONFIRMING': return renderConfirmation();
            case 'SEARCHING': return renderSearching();
            case 'IN_PROGRESS': return renderInProgress();
            default: return renderBookingForm();
        }
    }

    return (
        <div className="app-container">
            <div className="map-background">
                <header className="app-header">
                    <h1>Basavakalyan Rides</h1>
                </header>
            </div>
            <div className="booking-card">
                {renderContent()}
            </div>
        </div>
    );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);
