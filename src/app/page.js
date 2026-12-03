import React from 'react';
import HeroBanner from './components/HeroBanner';
import Features from './components/Features';
import UpcomingEvents from './components/UpcomingEvents';

const HomePage = () => {
  return <>
    <HeroBanner></HeroBanner>
    <Features></Features>
    <UpcomingEvents></UpcomingEvents>
  </>;
};

export default HomePage;