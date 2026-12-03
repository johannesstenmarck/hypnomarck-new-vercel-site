import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import SiteNav from './SiteNav.jsx';
import SiteFooter from './SiteFooter.jsx';
import BookingModal from './BookingModal.jsx';
import { trackBookingEvent } from '../analytics.js';
import '../theme.css';

export default function SiteShell(){
 const [showBookingModal,setShowBookingModal]=useState(false);
 const bookingEntryOpened=useRef(null);
 const location=useLocation();
 const openBooking=useCallback(()=>{setShowBookingModal(true);trackBookingEvent('booking_start');},[]);
 // /boka is a permanent public contract for printed QR codes.
 useEffect(()=>{
  if(location.pathname!=='/boka')bookingEntryOpened.current=null;
  else if(bookingEntryOpened.current!==location.key){bookingEntryOpened.current=location.key;openBooking();}
 },[location.pathname,location.key,openBooking]);
 useEffect(()=>{
  if(location.hash){const frame=requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());return()=>cancelAnimationFrame(frame);}
  window.scrollTo(0,0);
 },[location.pathname,location.hash]);
 return <div className="hm-site"><a className="skip-link" href="#innehall">Hoppa till innehållet</a><SiteNav/><main id="innehall"><Outlet context={{openBooking}}/></main><SiteFooter/><BookingModal open={showBookingModal} onClose={()=>setShowBookingModal(false)}/></div>;
}
