import React from 'react';
import HomeLanding from './HomeLanding';
import PositiveNews from './Positivenews';

export const HomeView = (actions) => (
  <div className="view-panel anim-in home-view">
    <HomeLanding {...actions} />
    <PositiveNews />
  </div>
);
