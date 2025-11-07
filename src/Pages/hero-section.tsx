"use client";

import { motion } from "motion/react";
import { InfiniteMovingCards } from "../components/ui/infinite-moving-cards";
import { Button } from "../components/ui/button";
import HerosectionImage from "../assets/herosectionImage.png";
import { useNavigate } from "react-router-dom";
import Footer from "../components/ui/Footer";


export default function HeroSectionOne() {

  const navigate = useNavigate();



  const items = [
    {
      quote: "The intuitive interface made course management effortless for our instructors and engaging for our students.",
      name: "Anjali Sharma",
      title: "Assistant Professor"
    },
    {
      quote: "Real-time analytics gave us deep insights into learner progress and allowed us to personalize training programs.",
      name: "Rahul Mehta",
      title: "HR Training Manager"
    },
    {
      quote: "As a remote learner, I appreciated the seamless access to materials and support, even on my mobile device.",
      name: "Priya Singh",
      title: "MBA Student"
    },
    {
      quote: "Streamlined assignment submissions and automated grading saved our faculty countless hours every week.",
      name: "Dr. Ashok Kumar",
      title: "Dean of Academics"
    },
    {
      quote: "The collaborative tools enabled active discussions and networking amongst our global cohort.",
      name: "Meghana Reddy",
      title: "Head of Professional Development"
    },
    {
      quote: "Robust security and compliance features made it easy to roll out training for our regulated industry.",
      name: "Vikram Patel",
      title: "Compliance Officer"
    },
    {
      quote: "The learning paths feature helped onboard our new hires quickly and consistently across all branches.",
      name: "Sachin Gupta",
      title: "Operations Lead"
    }
  ]



  return (
    <div className=" relative mx-auto  flex w-full flex-col items-center justify-center">
      <div className="absolute inset-y-0 left-0 h-full w-px bg-neutral-200/80 dark:bg-neutral-800/80">
        <div className="absolute top-0 h-40 w-px bg-gradient-to-b from-transparent via-blue-500 to-transparent" />
      </div>
      <div className="absolute inset-y-0 right-0 h-full w-px bg-neutral-200/80 dark:bg-neutral-800/80">
        <div className="absolute h-40 w-px bg-gradient-to-b from-transparent via-blue-500 to-transparent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px w-full bg-neutral-200/80 dark:bg-neutral-800/80">
        <div className="absolute mx-auto h-px w-40 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
      </div>
      <div className="px-4 py-10 md:py-20">
        <h1 className="relative z-10 mx-auto max-w-4xl text-center text-2xl font-bold text-slate-700 md:text-4xl lg:text-7xl dark:text-slate-300">
          {"Empower Learning and Teaching Instantly"
            .split(" ")
            .map((word, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, filter: "blur(4px)", y: 10 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.1,
                  ease: "easeInOut",
                }}
                className="mr-2 inline-block"
              >
                {word}
              </motion.span>
            ))}
        </h1>
        <motion.p
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: 0.3,
            delay: 0.8,
          }}
          className="relative z-10 mx-auto max-w-xl py-4 text-center text-lg font-normal text-neutral-600 dark:text-neutral-400"
        >
          Access interactive courses, track your progress, and share knowledge all in one easy-to-use platform.
        </motion.p>
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            duration: 0.3,
            delay: 1,
          }}
          className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <Button className="w-60 transform rounded-lg bg-black px-6 py-2 font-medium text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200"
            onClick={() => (navigate("/dashboard"))}
          >
            Explore Now
          </Button>
          <Button className="w-60 transform rounded-lg border border-gray-300 bg-white px-6 py-2 font-medium text-black transition-all duration-300 hover:-translate-y-0.5 hover:bg-gray-100 dark:border-gray-700 dark:bg-black dark:text-white dark:hover:bg-gray-900"
          onClick={() => (navigate("/register"))}
          >
            Sign Up
          </Button>
        </motion.div>
        <motion.div
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.3,
            delay: 1.2,
          }}
          className="relative z-10 mt-20 rounded-3xl border border-neutral-200 bg-neutral-100 p-4 shadow-md dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div className="w-full  overflow-hidden rounded-xl border border-gray-300 dark:border-gray-700">
            <img
              src={HerosectionImage}
              alt="Landing page preview"
              className="aspect-[16/9] h-full w-full object-cover"
              height={1000}
              width={1000}
            />
          </div>

        </motion.div>


      </div>

      <motion.div className="mt-4 mb-1 flex flex-col items-center justify-center space-y-4">
        <h1 className="relative z-10 mx-auto max-w-4xl text-center text-2xl font-bold text-slate-700 md:text-4xl lg:text-7xl dark:text-slate-300">
          {"See What Others Say, About Us"
            .split(" ")
            .map((word, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, filter: "blur(4px)", y: 10 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.1,
                  ease: "easeInOut",
                }}
                className="mr-2 inline-block"
              >
                {word}
              </motion.span>
            ))}
        </h1>


        <InfiniteMovingCards items={items} speed="slow" className="w-full" />
      </motion.div>

        <Footer/>

    </div>
  );
}

