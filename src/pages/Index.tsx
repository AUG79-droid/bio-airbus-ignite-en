import { RESET_NOTICE, returnToCover, resetBioLab } from "@/data/reset-biolab";
import { useState, useLayoutEffect, useEffect } from "react";
import { setPreferredTrack, preferredTrack } from "@/components/biolab/PilotAssessment";
import { challengeTrack, type Track } from "@/data/resilience-expansion";
import Workshop from "@/components/biolab/Workshop";
import { BioLabProvider, useBioLab } from "@/contexts/BioLabContext";
import BioLabNav from "@/components/biolab/BioLabNav";
import BioLabGuide from "@/components/biolab/BioLabGuide";
import WelcomeScreen from "@/components/biolab/WelcomeScreen";
import HowItWorksScreen from "@/components/biolab/HowItWorksScreen";
import TeamsScreen from "@/components/biolab/TeamsScreen";
import ChallengeRoulette from "@/components/biolab/ChallengeRoulette";
import NatureLibrary from "@/components/biolab/NatureLibrary";
import MatchingScreen from "@/components/biolab/MatchingScreen";
import BioCanvasScreen from "@/components/biolab/BioCanvasScreen";
import PitchScreen from "@/components/biolab/PitchScreen";
import VotingScreen from "@/components/biolab/VotingScreen";
import ResultsScreen from "@/components/biolab/ResultsScreen";
import { AnimatePresence, motion } from "framer-motion";

function BioLabApp() {
  const { currentScreen, nextScreen, prevScreen, resetSession, activeTeam, teams, setScreen } = useBioLab();
  useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:"instant"});},[currentScreen]);
  const [landing,setLanding]=useState(true);
  const startTrack=(track:Track,participation:"single"|"competition")=>{
    if(participation==="competition"){window.location.assign(import.meta.env.BASE_URL+"?workshop=1&track="+track);return;}
    if(teams.length>0){
      if(!window.confirm("Start a new challenge? The saved individual session in this browser will be replaced."))return;
      resetSession();
    }
    setPreferredTrack(track);
    setLanding(false);
    setScreen(1);
  };
  const resume=()=>{setLanding(false);if(currentScreen===0)setScreen(1);};
  if(landing||currentScreen===0)return <div className="min-h-screen bg-background"><div className="max-w-6xl mx-auto p-4"><nav aria-label="Idioma / Language" className="flex flex-wrap items-center gap-3 mb-4"><span className="font-semibold">English · EN</span><a href="https://aug79-droid.github.io/bio-airbus-ignite/?hubLang=es" lang="es" className="underline font-semibold">Español · ES</a></nav></div><WelcomeScreen onNext={startTrack} onResume={currentScreen>0||teams.length>0?resume:undefined}/><BioLabGuide stageOverride={0}/></div>;

  const screens = [
    <WelcomeScreen onNext={startTrack} />,
    <HowItWorksScreen onNext={nextScreen} onBack={prevScreen} />,
    <TeamsScreen onNext={nextScreen} onBack={prevScreen} />,
    <ChallengeRoulette lockedTrack={activeTeam?.challenge?challengeTrack(activeTeam.challenge.id):preferredTrack()} key={activeTeam?.id ?? "none"} onNext={nextScreen} onBack={prevScreen} />,
    <NatureLibrary onNext={nextScreen} onBack={prevScreen} />,
    <MatchingScreen onNext={nextScreen} onBack={prevScreen} />,
    <BioCanvasScreen onNext={nextScreen} onBack={prevScreen} />,
    <PitchScreen onNext={nextScreen} onBack={prevScreen} />,
    <VotingScreen onNext={nextScreen} onBack={prevScreen} />,
    <ResultsScreen onRestart={resetBioLab} />,
  ];

  return (
    <div className="min-h-screen bg-background">
      <BioLabNav />
      <BioLabGuide />
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          onAnimationStart={()=>window.scrollTo({top:0,left:0,behavior:"instant"})}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={currentScreen > 0 ? "pt-20" : ""}
        >
          {screens[currentScreen]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function Index() {
  useEffect(()=>{const onReset=(event:StorageEvent)=>{if(event.key===RESET_NOTICE&&event.newValue!==null)returnToCover();};window.addEventListener("storage",onReset);return()=>window.removeEventListener("storage",onReset);},[]);
  const query=new URLSearchParams(window.location.search);
  if(query.get('workshop')==='1'&&(query.has('code')||['general','climate','resilience'].includes(query.get('track')??'')))return <Workshop/>;
  return (
    <BioLabProvider>
      <BioLabApp />
    </BioLabProvider>
  );
}
