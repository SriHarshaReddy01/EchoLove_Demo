"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SubscriptionDetails } from "@/features/auth/server/service";
import { cn } from "@/lib/utils";
import { DotIcon, GaugeCircle, Mic } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "../ui/progress";

interface QuotaIndicatorProps {
  data: SubscriptionDetails | null;
}

// Animation variants
const popoverVariants = {
  hidden: { opacity: 0, scale: 0.96, y: -8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 25,
      mass: 0.5,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: -8,
    transition: {
      duration: 0.15,
      ease: "easeOut",
    },
  },
};

const progressVariants = {
  initial: { width: 0 },
  animate: (width: number) => ({
    width: `${width}%`,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
      delay: 0.1,
    },
  }),
};

const tabContentVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.2,
    },
  },
};

export const QuotaIndicator = ({ data }: QuotaIndicatorProps) => {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("generations");

  useEffect(() => setMounted(true), []);

  if (!mounted || !data) return null;

  const {
    usedGenerations = 0,
    maxGenerations,
    usedVoiceProfiles = 0,
    maxVoiceProfiles,
    tierName,
  } = data;

  const remainingGenerations = maxGenerations - usedGenerations;
  const generationPercentage = (usedGenerations / maxGenerations) * 100;

  const remainingVoiceProfiles = maxVoiceProfiles - usedVoiceProfiles;
  const voiceProfilePercentage = (usedVoiceProfiles / maxVoiceProfiles) * 100;

  const getGenerationStatusColor = () => {
    if (generationPercentage >= 90) return "text-red-500";
    if (generationPercentage >= 70) return "text-amber-500";
    return "text-emerald-500";
  };

  const getVoiceProfileStatusColor = () => {
    if (voiceProfilePercentage >= 90) return "text-red-500";
    if (voiceProfilePercentage >= 70) return "text-amber-500";
    return "text-emerald-500";
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 30,
          }}
        >
          <Button
            className="h-auto w-full justify-between rounded-xl border px-3 py-2 shadow-sm"
            variant="outline"
          >
            <div className="flex flex-col justify-start">
              <span className="text-start">Quota</span>
              <div className="flex text-muted-foreground text-xs">
                <span>{remainingGenerations} gens</span>
                <DotIcon className="h-2 w-2" />
                <span>{remainingVoiceProfiles} voices</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex flex-col gap-1.5">
                <span className="sr-only">Generation usage</span>
                <Progress 
                  value={generationPercentage} 
                  className={cn("h-1 w-10")}
                />
                <span className="sr-only">Voice profile usage</span>
                <Progress 
                  value={voiceProfilePercentage} 
                  className={cn("h-1 w-10")}
                />
              </div>
              <motion.div
                animate={{
                  rotate: [0, 5, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatDelay: 5,
                }}
              >
                <GaugeCircle
                  className={cn("h-4 w-4", getGenerationStatusColor())}
                />
              </motion.div>
            </div>
          </Button>
        </motion.div>
      </PopoverTrigger>
      <AnimatePresence>
        <PopoverContent
          align="end"
          sideOffset={10}
          className="ml-4 w-80 overflow-hidden rounded-xl p-0 shadow-xl"
          asChild
        >
          <motion.div
            variants={popoverVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="space-y-0 divide-y">
              <div className="bg-background p-4">
                <div className="mb-2 flex items-center justify-between">
                  <motion.h4
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="font-medium text-sm"
                  >
                    Quota Usage
                  </motion.h4>
                  <motion.span
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground text-xs"
                  >
                    {tierName}
                  </motion.span>
                </div>

                <Tabs
                  defaultValue="generations"
                  className="mt-2"
                  onValueChange={handleTabChange}
                >
                  <TabsList className="grid h-8 w-full grid-cols-2">
                    <TabsTrigger
                      value="generations"
                      className="flex items-center gap-1.5 text-xs"
                    >
                      <motion.div
                        animate={{
                          scale: activeTab === "generations" ? [1, 1.2, 1] : 1,
                        }}
                        transition={{
                          duration: 0.5,
                          times: [0, 0.5, 1],
                        }}
                      >
                        <GaugeCircle
                          className={cn(
                            "h-3.5 w-3.5",
                            getGenerationStatusColor()
                          )}
                        />
                      </motion.div>
                      <span>Generations</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="voices"
                      className="flex items-center gap-1.5 text-xs"
                    >
                      <motion.div
                        animate={{
                          scale: activeTab === "voices" ? [1, 1.2, 1] : 1,
                        }}
                        transition={{
                          duration: 0.5,
                          times: [0, 0.5, 1],
                        }}
                      >
                        <Mic
                          className={cn(
                            "h-3.5 w-3.5",
                            getVoiceProfileStatusColor()
                          )}
                        />
                      </motion.div>
                      <span>Voice Profiles</span>
                    </TabsTrigger>
                  </TabsList>

                  <AnimatePresence mode="wait">
                    {activeTab === "generations" && (
                      <TabsContent
                        value="generations"
                        className="mt-3 space-y-3"
                      >
                        <motion.div
                          key="generations-content"
                          variants={tabContentVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          className="space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Usage</span>
                            <span>
                              {usedGenerations}/{maxGenerations}
                            </span>
                          </div>
                          <Progress 
                            value={generationPercentage} 
                            className="h-1.5"
                          />
                        </motion.div>

                        <motion.div
                          variants={tabContentVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          transition={{ delay: 0.1 }}
                          className="rounded-md bg-muted/50 p-3"
                        >
                          <ul className="space-y-2 text-xs">
                            <li className="flex justify-between">
                              <span className="text-muted-foreground">
                                Monthly Limit:
                              </span>
                              <span>{maxGenerations} generations</span>
                            </li>
                            <li className="flex justify-between">
                              <span className="text-muted-foreground">
                                Used This Month:
                              </span>
                              <span>{usedGenerations} generations</span>
                            </li>
                            <li className="flex justify-between font-medium">
                              <span>Remaining:</span>
                              <span>{remainingGenerations} generations</span>
                            </li>
                          </ul>
                        </motion.div>
                      </TabsContent>
                    )}

                    {activeTab === "voices" && (
                      <TabsContent value="voices" className="mt-3 space-y-3">
                        <motion.div
                          key="voices-content"
                          variants={tabContentVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          className="space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Usage</span>
                            <span>
                              {usedVoiceProfiles}/{maxVoiceProfiles}
                            </span>
                          </div>
                          <Progress 
                            value={voiceProfilePercentage} 
                            className="h-1.5"
                          />
                        </motion.div>

                        <motion.div
                          variants={tabContentVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          transition={{ delay: 0.1 }}
                          className="rounded-md bg-muted/50 p-3"
                        >
                          <ul className="space-y-2 text-xs">
                            <li className="flex justify-between">
                              <span className="text-muted-foreground">
                                Total Limit:
                              </span>
                              <span>{maxVoiceProfiles} profiles</span>
                            </li>
                            <li className="flex justify-between">
                              <span className="text-muted-foreground">
                                Currently Used:
                              </span>
                              <span>{usedVoiceProfiles} profiles</span>
                            </li>
                            <li className="flex justify-between font-medium">
                              <span>Available:</span>
                              <span>{remainingVoiceProfiles} profiles</span>
                            </li>
                          </ul>
                        </motion.div>
                      </TabsContent>
                    )}
                  </AnimatePresence>
                </Tabs>
              </div>

              {/* Overall Quota Progress */}
              <div className="bg-muted/20 px-4 py-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium">Overall Quota</span>
                  <span className="text-muted-foreground">
                    {Math.round(
                      (usedGenerations / maxGenerations +
                        usedVoiceProfiles / maxVoiceProfiles) *
                        50
                    )}
                    % used
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className={cn(
                      "h-full bg-gradient-to-r from-emerald-500 to-sky-500"
                    )}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${
                        (usedGenerations / maxGenerations +
                          usedVoiceProfiles / maxVoiceProfiles) *
                        50
                      }%`,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                      delay: 0.1,
                    }}
                  />
                </div>
              </div>

              <div className="bg-muted/30 p-3 text-center">
                <Popover>
                  <PopoverTrigger asChild>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button
                        variant="link"
                        size="sm"
                        className="h-auto p-0 text-xs"
                      >
                        Upgrade for more quota
                      </Button>
                    </motion.div>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-64 overflow-hidden rounded-xl p-0 shadow-lg"
                    align="center"
                    sideOffset={8}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                      className="space-y-0"
                    >
                      <div className="bg-gradient-to-br from-indigo-50 to-sky-50 px-4 py-3 dark:from-indigo-950/40 dark:to-sky-950/40">
                        <h4 className="font-medium text-sm">✨ Coming Soon</h4>
                        <p className="mt-1 text-muted-foreground text-xs">
                          Pricing plans are currently in development.
                        </p>
                      </div>
                      <div className="px-4 py-3 text-xs">
                        <p className="leading-relaxed">
                          🎁 Enjoy limited access at no cost while we finalize
                          our premium offerings.
                        </p>
                      </div>
                    </motion.div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </motion.div>
        </PopoverContent>
      </AnimatePresence>
    </Popover>
  );
};
