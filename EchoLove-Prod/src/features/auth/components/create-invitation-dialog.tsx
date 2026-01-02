"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { InvitationForm } from "./invitation-form";

export const CreateInvitationDialog = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  return (
    <Dialog onOpenChange={setIsOpen} open={isOpen}>
      <DialogTrigger asChild>
        <Button icon={UserPlus} iconPlacement="right" size="sm">
          Create Invitation
        </Button>
      </DialogTrigger>
      <DialogContent>
        <InvitationForm handleSuccess={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
};
