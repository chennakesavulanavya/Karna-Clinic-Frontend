import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

import { useAppointment } from "@/hooks/useAppointment";

export default function ConsentStep({
  nextStep,
  prevStep,
}) {

  const {
    appointmentData,
    setAppointmentData,
  } = useAppointment();

  const handleConsent = (checked) => {

    setAppointmentData((prev)=>({

      ...prev,

      consent: checked,

    }));

  };

  return (

<div className="border border-border rounded-3xl bg-card p-10">

<h2 className="text-5xl font-bold text-foreground">

Consent Agreement

</h2>

<p className="text-muted-foreground mt-3 mb-10">

Please approve the consent agreement to continue.

</p>

<div className="border border-border rounded-2xl p-6 flex gap-4 items-center">

<Checkbox

checked={appointmentData.consent}

onCheckedChange={handleConsent}

/>

<p className="text-foreground">

I agree to share my medical details with Karna Clinic for consultation and treatment purposes.

</p>

</div>

<div className="flex justify-between mt-10">

<Button
variant="outline"
onClick={prevStep}
>

Previous

</Button>

<Button

disabled={!appointmentData.consent}

onClick={nextStep}

>

Next

</Button>

</div>

</div>

);

}