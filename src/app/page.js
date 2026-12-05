import React from 'react';
import HeroBanner from './components/HeroBanner';
import Features from './components/Features';
import UpcomingEvents from './components/UpcomingEvents';
import EventGallery from './components/EventGallery';

const HomePage = () => {
  return <>
    <HeroBanner></HeroBanner>
    <Features></Features>
    <UpcomingEvents></UpcomingEvents>
    <EventGallery></EventGallery>
  </>;
};

export default HomePage;