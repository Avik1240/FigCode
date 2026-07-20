import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import {
  GenerationForm, FigmaMetadata, TechStack, ComponentOptions,
  defaultStack, defaultOptions, GenerationResult,
} from "@/types";

interface GeneratorState {
  form:    GenerationForm;
  result?: GenerationResult;

  // Step navigation
  setStep:   (step: number) => void;
  nextStep:  () => void;
  prevStep:  () => void;
  resetForm: () => void;

  // Figma URL
  setFigmaUrl:  (url: string)          => void;
  setMetadata:  (meta: FigmaMetadata)  => void;

  // Stack
  setStack:  (stack: Partial<TechStack>) => void;

  // Options
  setOptions:(options: Partial<ComponentOptions>) => void;
  toggleOption:(key: keyof ComponentOptions)      => void;

  // Prompt
  setPrompt: (prompt: string) => void;

  // Result
  setResult: (result: GenerationResult) => void;
  clearResult:() => void;
}

const initialForm: GenerationForm = {
  step:     1,
  figmaUrl: "",
  stack:    { ...defaultStack },
  options:  { ...defaultOptions },
  prompt:   "",
};

export const useGeneratorStore = create<GeneratorState>()(
  devtools(
    persist(
      (set, get) => ({
        form:   { ...initialForm },
        result: undefined,

        setStep:  (step)  => set((s) => ({ form: { ...s.form, step } })),
        nextStep: ()      => set((s) => ({ form: { ...s.form, step: s.form.step + 1 } })),
        prevStep: ()      => set((s) => ({ form: { ...s.form, step: Math.max(1, s.form.step - 1) } })),
        resetForm:()      => set({ form: { ...initialForm }, result: undefined }),

        setFigmaUrl: (url)  => set((s) => ({ form: { ...s.form, figmaUrl: url } })),
        setMetadata: (meta) => set((s) => ({ form: { ...s.form, metadata: meta } })),

        setStack:  (partial) => set((s) => ({
          form: { ...s.form, stack: { ...s.form.stack, ...partial } },
        })),

        setOptions: (partial) => set((s) => ({
          form: { ...s.form, options: { ...s.form.options, ...partial } },
        })),

        toggleOption: (key) => set((s) => ({
          form: {
            ...s.form,
            options: { ...s.form.options, [key]: !s.form.options[key] },
          },
        })),

        setPrompt: (prompt) => set((s) => ({ form: { ...s.form, prompt } })),

        setResult:   (result) => set({ result }),
        clearResult: ()       => set({ result: undefined }),
      }),
      { name: "figma2code-generator", partialize: (s) => ({ form: s.form }) }
    ),
    { name: "GeneratorStore" }
  )
);
