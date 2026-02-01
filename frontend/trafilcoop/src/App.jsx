import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import './index.css'
import React from 'react';
import DataDictionary from './DataDictionary'


// Router principale di React
import {BrowserRouter, Routes, Route} from 'react-router-dom';

// Import delle pagine principali
import Registrazione from './registrazione';
import Login from './login';
import Dashboard from './Dashboard'
import Home from './Home'
import EventDetail from "./EventDetail";

// Import dei form per la creazione degli eventi EPCIS
import ObjectEvent from './ObjectEvent'
import TransformationEvent from './TransformationEvent'
import AggregationEvent from './AggregationEvent'

// Dashboard riservata agli admin
import AdminDashboard from './AdminDashboard'


function App(){

  return (
    <>
      {/* Router principale che gestisce la navigazione SPA */}
      <BrowserRouter>

        {/* Lista delle rotte della tua applicazione */}
        <Routes>

          {/* Homepage */}
          <Route path ='/' element={<Home />} />

          {/* Registrazione utente */}
          <Route path='/registrazione' element={<Registrazione />} />

          {/* Login utente */}
          <Route path='/login' element={<Login />} /> 

          {/* Dashboard utente normale */}
          <Route path='/dashboard' element={<Dashboard />} /> 

          {/* Creazione ObjectEvent */}
          <Route path='/createEvent' element={<ObjectEvent />} /> 

          {/* Creazione TransformationEvent */}
          <Route path='/createTransformationEvent' element={<TransformationEvent />} /> 

          {/* Creazione AggregationEvent */}
          <Route path='/createAggregationEvent' element={<AggregationEvent />} /> 

          {/* Dashboard amministrativa */}
          <Route path='/adminDashboard' element={<AdminDashboard />} /> 

          {/* Pagina dettaglio evento (dinamica, con ID nell’URL) */}
          <Route path="/event/:id" element={<EventDetail />} /> 

          {/* Pagina Dizionario Dati*/}
          <Route path='/dictionary' element={<DataDictionary />} />


        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;