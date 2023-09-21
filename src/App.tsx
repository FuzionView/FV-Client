import React from 'react';
import './main.scss';
import { MenuBar, Map } from './components';

class App extends React.Component {
  render() {
    return (
      <>
        <MenuBar />
        <Map />
      </>
    );
  }
}

export default App;
