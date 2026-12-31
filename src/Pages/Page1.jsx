import React, { useRef, useState } from 'react'
// import TiltText from '../Components/TiltText'
import PageBottom from '../Components/PageBottom'
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import TiltText from '../Components/TiltText';

function Page1() {
    const tiltRef= useRef(null);
    const [xvalue , setXValue]=useState(0);
    const [yvalue , setYValue]=useState(0);
    const mouseMoving=(e)=>{
        // setXValue(e.clientX/100);
        // setYValue(e.clientY/100);
        setXValue((e.clientX-tiltRef.current.getBoundingClientRect().x - tiltRef.current.getBoundingClientRect().width/2)/40)
        setYValue(-(e.clientY-tiltRef.current.getBoundingClientRect().y - tiltRef.current.getBoundingClientRect().height/2)/10)    
    }
    useGSAP(function(){
        gsap.to(tiltRef.current,{
            transform : `rotateX(${yvalue}deg) rotateY(${xvalue}deg)`,
            duration:5,
            ease:'sine.out'
        })
    },[xvalue,yvalue])


  return (
    <div onMouseMove={(e)=>{mouseMoving(e)}} className=' relative h-screen supports-[height:100svh]:h-[100svh] w-full bg-[#f6f4f4] py-3 px-3 lg:px-7'>
      <div id='page-in' className=' relative h-full max-lg:flex max-lg:items-center px-5 lg:p-28 w-full shadow-md shadow-gray-300 rounded-[32px] lg:rounded-[50px] bg-[#1D1D1C]'>
        <TiltText tiltRef={tiltRef} />
        <PageBottom/>
      </div>
    </div>
  )
}

export default Page1
