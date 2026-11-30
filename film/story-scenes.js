/* Durations are seconds on Play. Scrolling uses the same edit with its own travel distance. */
(() => {
  const routed = (id, label, duration, group, title, copy, art, controls) =>
    ({id, label, duration, group, title, copy, art, controls});
  const shots = [
    routed('idea','Find a weekend',2.7,0,'Trips, friends, <s>hassle.</s>', 'Wilder looks at your friends’ calendars for a weekend you’re all free.', 'cal'),
    routed('invitation','Invite your friends',2.9,1,'Are <em>you in?</em>', c=>'Wilder invites you and '+c.company+' to get away on '+c.date+'.', 'invite'),
    routed('group-chat','Make a plan',3.1,1,'A hike by <em>the sea?</em>', 'Together they write a brief: dates, at most €400 each, the sea and a hike. Where exactly is left open.', 'chat'),
    routed('bureau','Send the group brief',3.6,2,'One brief. <em>Two offers.</em>', 'Wilder sends their dates, budget and wishes to travel agencies. Their names stay hidden.', 'brief'),
    routed('offers','Choose a trip',3.6,2,'Which <em>trip?</em>', 'Agencies answer with complete trips. The friends vote for their favourite.', 'ballot'),
    routed('shares','Pay your share',2.5,3,'Everyone <em>chips in.</em>', c=>'Before anyone pays, Wilder names the agency that runs the trip: '+c.organiser+'. Then each friend authorises their own '+c.price+'.', 'shares'),
    routed('tickets','Pack for the trip',1.9,4,'See you <em>Friday.</em>', c=>'Booked: '+c.offer+', '+c.date+'. A ticket for each friend, and one shared tab for meals and petrol.', 'tickets'),
    routed('flyover','Departure',2,5,'Next stop, <em>Lofoten.</em>', c=>'The paper plane takes off with '+c.date+' on its banner. Beyond the window, the first mountains start to rise.', 'departure'),
    routed('mountains','The mountains',1.8,5,'Hello, <em>Lofoten.</em>', 'Red fishing cabins sit at the foot of the mountains. This is where the friends begin.', 'mountains'),
    routed('beach','The beach',1.7,5,'Down to the <em>water.</em>', 'Over the headland, a strip of pale sand. They leave their shoes together at the edge of the surf.', 'beach'),
    routed('harbour','The harbour',1.7,5,'Along the <em>quay.</em>', 'By the time they reach the harbour, the little boats are rocking against the dock.', 'harbour'),
    routed('trail','The ridge walk',1.7,5,'One more <em>switchback.</em>', 'From up here they can trace the coast they’ve just walked. They stop on the ridge and look back.', 'trail'),
    routed('midnight','Midnight sun',2.8,5,'Still <em>light.</em>', 'It’s nearly midnight. The friends sit by the water a little longer. A few days ago, this was just a pink square on a calendar.', 'midnight','ending')
  ];
  // Keep bookmarked scenes and saved review notes pointing at the same action
  // even when that action now lives within a longer continuous shot.
  const oldMoments={
    dates:['idea',.35,1], address:['invitation',0,.23],
    'group-brief':['group-chat',.76,1],
    'send-brief':['bureau',0,.48], 'brief-flight':['bureau',0,.48],
    'return-offers':['offers',0,.48], 'offers-flight':['offers',0,.48],
    vote:['offers',.66,.98], 'payment-flight':['shares',.50,1], dispatch:['tickets',0,.19],
    'tickets-flight':['tickets',0,.18], packing:['tickets',.25,.85],
    agency:['bureau',.48,1], booking:['shares',0,.50], trip:['mountains',0,1]
  };
  window.WilderFilm = {
    shots,
    groups:['Availability','Proposal','Brief & offers','Checkout','Booked','The trip'],
    aliases:Object.fromEntries(Object.entries(oldMoments).map(([id,[next]])=>[id,next])),
    resolve(id,t){
      const old=oldMoments[id];
      return old?{id:old[0],t:old[1]+(old[2]-old[1])*(t??.66)}:{id,t};
    },
    getStops(state){
      if(!state.shared)return shots.slice(0,1);
      if(!state.names.length||state.decision==='pass')return shots.slice(0,2);
      return shots;
    }
  };
})();
