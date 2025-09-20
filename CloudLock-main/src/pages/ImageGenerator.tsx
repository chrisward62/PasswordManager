
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Download, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [imageType, setImageType] = useState<string>("alerts");

  const imageTypes = [
    { id: "alerts", name: "Security Alerts Dashboard", description: "A dashboard showing security alerts and notifications" },
    { id: "autofill", name: "Password Autofill", description: "Browser autofill feature securely entering credentials" },
    { id: "completed", name: "Task Completion", description: "User completing a security task with checkmarks" },
    { id: "generator", name: "Password Generator", description: "Strong password being generated with visual elements" },
    { id: "phishing", name: "Phishing Detection", description: "AI detecting phishing attempts with warning shields" },
    { id: "sync", name: "Cloud Synchronization", description: "Passwords syncing across multiple devices" },
    { id: "vault", name: "Password Vault", description: "Secure vault with organized passwords protected by a lock" }
  ];

  const predefinedPrompts: Record<string, string> = {
    alerts: "Cybersecurity dashboard showing red alert notifications, security warnings, and threat notifications. High-tech interface with password breach alerts.",
    autofill: "Browser showing password autofill feature with secure credential entry, login form with autofill dropdown, biometric authentication.",
    completed: "User completing security tasks with green checkmarks, successful password change, account security setup complete.",
    generator: "Password generator interface creating complex passwords, random character strings with special symbols, strength meter showing maximum security.",
    phishing: "AI system detecting phishing attempts, security shield blocking fraudulent websites, warning signs around suspicious emails.",
    sync: "Cloud synchronization of passwords across devices, laptop, smartphone and tablet with synchronized security icons, secure data transfer.",
    vault: "Digital vault with organized passwords, secure credential storage with strong lock, encrypted password manager interface."
  };

  const handleTypeChange = (type: string) => {
    setImageType(type);
    setPrompt(predefinedPrompts[type] || "");
  };

  const generateImage = async () => {
    if (!prompt) {
      toast({
        title: "Error",
        description: "Please enter a prompt to generate an image",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: { prompt }
      });
      
      if (error) throw error;
      
      if (data.image) {
        setGeneratedImage(data.image);
        toast({
          title: "Success",
          description: "Image generated successfully"
        });
      }
    } catch (err) {
      console.error("Error generating image:", err);
      toast({
        title: "Error",
        description: "Failed to generate image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `placeholder-${imageType}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Image Downloaded",
      description: `placeholder-${imageType}.jpg has been downloaded.`
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col theme-transition">
      <Header />
      
      <main className="flex-1 px-4 md:px-6 py-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-6">CloudLock Image Generator</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Image Types</CardTitle>
                  <CardDescription>Select the type of image to generate</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {imageTypes.map(type => (
                    <Button
                      key={type.id}
                      variant={imageType === type.id ? "default" : "outline"}
                      className="w-full justify-start text-left mb-2"
                      onClick={() => handleTypeChange(type.id)}
                    >
                      <div>
                        <div className="font-medium">{type.name}</div>
                        <div className="text-xs text-muted-foreground">{type.description}</div>
                      </div>
                      {imageType === type.id && <ArrowRight className="ml-auto h-4 w-4" />}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Generate Image</CardTitle>
                  <CardDescription>Customize the prompt and generate your image</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Image Prompt</label>
                    <Textarea 
                      value={prompt} 
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder="Describe the image you want to generate..."
                      className="min-h-[100px]"
                    />
                  </div>
                  
                  <Button 
                    onClick={generateImage} 
                    disabled={isGenerating || !prompt}
                    className="w-full"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> 
                        Generating Image...
                      </>
                    ) : (
                      "Generate Image"
                    )}
                  </Button>

                  <Separator className="my-6" />

                  {generatedImage && (
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium">Generated Image</h3>
                      <div className="border rounded-md overflow-hidden">
                        <img 
                          src={generatedImage} 
                          alt="Generated" 
                          className="w-full h-auto object-cover" 
                        />
                      </div>
                      
                      <Button 
                        onClick={downloadImage}
                        variant="outline"
                        className="w-full"
                      >
                        <Download className="mr-2 h-4 w-4" /> 
                        Download as placeholder-{imageType}.jpg
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
