import React from 'react';
import logo from './logo.svg';
import './App.css';
import Navigation from './components/Navigation'
import CommentContainer from './components/CommentContainer'

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <Navigation />
        <CommentContainer />
      </header>
    </div>
  );
}

export default App;
