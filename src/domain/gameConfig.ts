// D02-D04 / AM-01-02: values extracted unchanged from the accepted V1.0 rules.
export const speciesLabels=[['bug','fix'],['test','testing','qa'],['refactor','technical-debt'],['ui','ux','design'],['feature','enhancement']] as const;
export const rewardPolicy={issue:50,pr:30,commit:5,dailyCommitLimit:10,initialDays:30,initialCap:1000} as const;
export const decorationRules=[{merged:1,name:'岩石'},{merged:3,name:'珊瑚'},{merged:5,name:'寶箱'},{merged:10,name:'沉船'},{merged:20,name:'遺跡'}] as const;
