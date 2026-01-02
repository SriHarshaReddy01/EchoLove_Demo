import type { ContentProcessingStatus, Generation } from "@prisma/client";
// src/features/generations/api/mockHooks.ts
import { useEffect, useState } from "react";

const title = "Meta's Approach to Partner Collaboration";
const description =
  "An in-depth exploration of how Meta engages with its partners and builds relationships in the tech ecosystem. This discussion covers their communication strategies, product development approach, and partnership models.";
const tags = [
  "Meta",
  "Technology",
  "Partnerships",
  "Social Media",
  "Business Strategy",
];

const extractedText = `# The Developer’s Roundtable

Artificial intelligence is rapidly transforming how we create, distribute, and consume digital content. From automated writing assistants to AI-generated images and videos, the landscape of content creation is evolving at an unprecedented pace.

## The Current State of AI in Content

Today's content creators have access to a wide range of AI-powered tools:

- **Writing assistants** that can generate articles, blog posts, and marketing copy
- **Image generators** that can create original visuals based on text prompts
- **Video synthesis** tools that can animate still images or create entirely new footage
- **Voice synthesis** technologies that can convert text to natural-sounding speech

These tools are becoming increasingly sophisticated, with some AI-generated content becoming nearly indistinguishable from human-created work.

## Challenges and Ethical Considerations

Despite the exciting possibilities, the rise of AI in content creation brings several challenges:

1. **Quality control** - While AI can generate content quickly, ensuring its accuracy, relevance, and value still requires human oversight.
2. **Authenticity concerns** - As AI-generated content becomes more prevalent, distinguishing between human and AI-created work becomes more difficult.
3. **Creative ownership** - Questions about who owns AI-generated content—the developer of the AI, the user who prompted it, or some combination—remain unresolved.
4. **Job displacement** - As AI takes over certain content creation tasks, some roles may become obsolete while new ones emerge.

## The Future Landscape

Looking ahead, we can expect AI to become an even more integral part of the content creation process. Rather than replacing human creators entirely, AI will likely serve as a powerful collaborator, handling routine tasks while humans focus on strategy, creativity, and emotional connection.

The most successful content creators of the future will be those who learn to effectively partner with AI, leveraging its capabilities while adding uniquely human insights and creativity.`;

const cleanedText = `The Developer’s Roundtable

Artificial intelligence is rapidly transforming how we create, distribute, and consume digital content. From automated writing assistants to AI-generated images and videos, the landscape of content creation is evolving at an unprecedented pace.

The Current State of AI in Content

Today's content creators have access to a wide range of AI-powered tools:

Writing assistants that can generate articles, blog posts, and marketing copy
Image generators that can create original visuals based on text prompts
Video synthesis tools that can animate still images or create entirely new footage
Voice synthesis technologies that can convert text to natural-sounding speech

These tools are becoming increasingly sophisticated, with some AI-generated content becoming nearly indistinguishable from human-created work.

Challenges and Ethical Considerations

Despite the exciting possibilities, the rise of AI in content creation brings several challenges:

Quality control - While AI can generate content quickly, ensuring its accuracy, relevance, and value still requires human oversight.
Authenticity concerns - As AI-generated content becomes more prevalent, distinguishing between human and AI-created work becomes more difficult.
Creative ownership - Questions about who owns AI-generated content—the developer of the AI, the user who prompted it, or some combination—remain unresolved.
Job displacement - As AI takes over certain content creation tasks, some roles may become obsolete while new ones emerge.

The Future Landscape

Looking ahead, we can expect AI to become an even more integral part of the content creation process. Rather than replacing human creators entirely, AI will likely serve as a powerful collaborator, handling routine tasks while humans focus on strategy, creativity, and emotional connection.

The most successful content creators of the future will be those who learn to effectively partner with AI, leveraging its capabilities while adding uniquely human insights and creativity.`;

const script = `Welcome to this exploration of the Developer’s Roundtable. Artificial intelligence is rapidly transforming how we create, distribute, and consume digital content. From automated writing assistants to AI-generated images and videos, the landscape of content creation is evolving at an unprecedented pace.

Let's look at the current state of AI in content. Today's content creators have access to a wide range of AI-powered tools. These include writing assistants that can generate articles, blog posts, and marketing copy; image generators that can create original visuals based on text prompts; video synthesis tools that can animate still images or create entirely new footage; and voice synthesis technologies that can convert text to natural-sounding speech.

These tools are becoming increasingly sophisticated, with some AI-generated content becoming nearly indistinguishable from human-created work.

However, despite the exciting possibilities, the rise of AI in content creation brings several challenges. First, there's quality control - while AI can generate content quickly, ensuring its accuracy, relevance, and value still requires human oversight. Second, we face authenticity concerns - as AI-generated content becomes more prevalent, distinguishing between human and AI-created work becomes more difficult. Third, questions about creative ownership remain unresolved - who owns AI-generated content? The developer of the AI, the user who prompted it, or some combination? Finally, as AI takes over certain content creation tasks, some roles may become obsolete while new ones emerge.

Looking ahead to the future landscape, we can expect AI to become an even more integral part of the content creation process. Rather than replacing human creators entirely, AI will likely serve as a powerful collaborator, handling routine tasks while humans focus on strategy, creativity, and emotional connection.

The most successful content creators of the future will be those who learn to effectively partner with AI, leveraging its capabilities while adding uniquely human insights and creativity.

Thank you for listening to this exploration of AI in content creation.`;

// Define the mock data structure
export const mockGenerationData: Record<
  string,
  Partial<Generation> & { status: ContentProcessingStatus }
> = {
  // Initial pending state
  pending: {
    id: "mock-gen-pending",
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "PENDING",
    runId: "run-123456-pending",
    userId: "user-123",
    voiceProfileId: "voice-123",
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
  },

  // Scraping state
  scraping: {
    id: "mock-gen-scraping",
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "SCRAPING",
    runId: "run-123456-scraping",
    userId: "user-123",
    voiceProfileId: "voice-123",
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },

  // Preprocessing state with extracted text
  preprocessing: {
    id: "mock-gen-preprocessing",
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "PREPROCESSING",
    runId: "run-123456-preprocessing",
    userId: "user-123",
    voiceProfileId: "voice-123",
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    extractedText,
  },

  // Generating script state with cleaned text
  generatingScript: {
    id: "mock-gen-script",
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "GENERATING_SCRIPT",
    runId: "run-123456-script",
    userId: "user-123",
    voiceProfileId: "voice-123",
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    extractedText,
    cleanedText,
  },

  // Synthesizing state with script
  synthesizing: {
    id: "mock-gen-synthesizing",
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "SYNTHESIZING",
    runId: "run-123456-synthesizing",
    userId: "user-123",
    voiceProfileId: "voice-123",
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    extractedText,
    cleanedText,
    script,
  },

  // Uploading state
  uploading: {
    id: "mock-gen-uploading",
    title,
    description,
    tags,
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "UPLOADING",
    runId: "run-123456-uploading",
    userId: "user-123",
    voiceProfileId: "voice-123",
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    extractedText,
    cleanedText,
    script,
  },

  // Completed state with media file
  completed: {
    id: "mock-gen-completed",
    title,
    description,
    tags,
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "COMPLETED",
    runId: "run-123456-completed",
    userId: "user-123",
    voiceProfileId: "voice-123",
    mediaFileId: "media-123456",
    duration: 180, // 3 minutes in seconds
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    extractedText,
    cleanedText,
    script,
  },

  // Failed state with error
  failed: {
    id: "mock-gen-failed",
    title,
    description,
    tags,
    originalUrl: "https://blog.example.com/article-about-ai",
    status: "FAILED",
    runId: "run-123456-failed",
    userId: "user-123",
    voiceProfileId: "voice-123",
    errorDetails:
      "Failed to synthesize audio: Voice profile not found or invalid.",
    createdAt: new Date(),
    updatedAt: new Date(),
    ogTitle: "The Developer’s Roundtable",
    ogDescription:
      "Here’s a question for you, how does Meta participate in open conversation with its partners? Meta is a large company, constantly building new products and variations on top of its social graph. As a…",
    ogImageUrl:
      "https://miro.medium.com/v2/da:true/resize:fit:1200/0*yR-VnOhkHeK099ez",
    ogAuthor: "Jane Smith",
    ogPublishedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    extractedText,
    cleanedText,
  },
};

// Types for the hook
type MockGenerationState = keyof typeof mockGenerationData;
type MockGenerationOptions = {
  initialState?: MockGenerationState;
  autoProgress?: boolean;
  progressInterval?: number;
  simulateLoading?: boolean;
  loadingDuration?: number;
};

/**
 * A hook that simulates the useGeneration hook but with mock data
 * for development and testing purposes.
 */
export const useMockGeneration = (
  generationId: string | null,
  options: MockGenerationOptions = {}
) => {
  const {
    initialState = "pending",
    autoProgress = false,
    progressInterval = 5000,
    simulateLoading = true,
    loadingDuration = 1000,
  } = options;

  const [currentState, setCurrentState] =
    useState<MockGenerationState>(initialState);
  const [isLoading, setIsLoading] = useState(simulateLoading);
  const [error, setError] = useState<Error | null>(null);

  // Simulate loading state
  useEffect(() => {
    if (simulateLoading && generationId) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, loadingDuration);

      return () => clearTimeout(timer);
    }
  }, [generationId, simulateLoading, loadingDuration]);

  // Auto-progress through states if enabled
  useEffect(() => {
    if (!autoProgress || !generationId || isLoading) return;

    const progressStates: MockGenerationState[] = [
      "pending",
      "scraping",
      "preprocessing",
      "generatingScript",
      "synthesizing",
      "uploading",
      "completed",
    ];

    const currentIndex = progressStates.indexOf(
      currentState as MockGenerationState
    );

    if (currentIndex < progressStates.length - 1) {
      const timer = setTimeout(() => {
        setCurrentState(progressStates[currentIndex + 1]);
      }, progressInterval);

      return () => clearTimeout(timer);
    }
  }, [currentState, autoProgress, generationId, isLoading, progressInterval]);

  // Return mock data in the same format as the real hook
  // Return mock data in the same format as the real hook
  return {
    data: generationId ? mockGenerationData[currentState] : undefined,
    isLoading,
    error,
    // Additional methods for controlling the mock state
    mockControls: {
      setState: (state: MockGenerationState) => setCurrentState(state),
      setError: (err: Error | null) => setError(err),
      setLoading: (loading: boolean) => setIsLoading(loading),
      currentState,
      availableStates: Object.keys(mockGenerationData) as MockGenerationState[],
      resetToInitial: () => setCurrentState(initialState),
      // Simulate progression to the next state
      progressToNextState: () => {
        const progressStates: MockGenerationState[] = [
          "pending",
          "scraping",
          "preprocessing",
          "generatingScript",
          "synthesizing",
          "uploading",
          "completed",
        ];

        const currentIndex = progressStates.indexOf(
          currentState as MockGenerationState
        );

        if (currentIndex < progressStates.length - 1) {
          setCurrentState(progressStates[currentIndex + 1]);
        }
      },
      // Simulate failure at the current state
      simulateFailure: () => {
        setCurrentState("failed");
      },
    },
  };
};

/**
 * A utility function to create a mock audio URL for development
 * This simulates the presigned URL that would be returned by the API
 */
export const getMockAudioUrl = () => {
  // Return a URL to a sample audio file
  // You could host this in your public folder for development
  return "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
};
