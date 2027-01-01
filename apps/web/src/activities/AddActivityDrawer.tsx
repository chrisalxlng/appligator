import type { Activity, ActivityType, Application } from "@appligator/shared";
import { Drawer, useSuccessToast } from "@appligator/ui";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FormDrawer } from "../forms/FormDrawer.tsx";
import { ActivityForm } from "./ActivityForm.tsx";
import { useAddActivity, useDiffersFromDetails } from "./activityQueries.ts";
import { rankActivityTypes } from "./activityRelevance.ts";
import { ActivityTypePicker } from "./ActivityTypePicker.tsx";
import { AdoptTermsDrawer } from "./AdoptTerms.tsx";

interface AddActivityDrawerProps {
  application: Application;
  activities: Activity[];
  title?: string;
  types?: ActivityType[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddActivityDrawer({
  application,
  activities,
  title,
  types = rankActivityTypes(activities.map(({ type }) => type)),
  open,
  onOpenChange,
}: AddActivityDrawerProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<{ type: ActivityType | null; open: boolean }>({
    type: null,
    open: false,
  });
  const differsFromDetails = useDiffersFromDetails(application.id);
  const [isAdopting, setIsAdopting] = useState(false);
  const onlyType = types.length === 1 ? types[0]! : null;

  function finish(activity: Activity) {
    setSelected((current) => ({ ...current, open: false }));
    onOpenChange(false);
    setIsAdopting(differsFromDetails(activity.id));
  }

  return (
    <>
      {onlyType ? (
        <NewActivityDrawer
          applicationId={application.id}
          type={onlyType}
          open={open}
          onOpenChange={onOpenChange}
          onSaved={finish}
        />
      ) : (
        <Drawer
          title={title ?? t("activities.form.addTitle")}
          closeLabel={t("common.close")}
          open={open}
          onOpenChange={onOpenChange}
        >
          <ActivityTypePicker
            rankedTypes={types}
            onSelect={(type) => setSelected({ type, open: true })}
          />
          <NewActivityDrawer
            applicationId={application.id}
            type={selected.type}
            open={selected.open}
            onOpenChange={(nextOpen) => setSelected((current) => ({ ...current, open: nextOpen }))}
            onSaved={finish}
          />
        </Drawer>
      )}
      <AdoptTermsDrawer
        application={application}
        activities={activities}
        open={isAdopting}
        onOpenChange={setIsAdopting}
      />
    </>
  );
}

interface NewActivityDrawerProps {
  applicationId: string;
  type: ActivityType | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (activity: Activity) => void;
}

function NewActivityDrawer({
  applicationId,
  type,
  open,
  onOpenChange,
  onSaved,
}: NewActivityDrawerProps) {
  const { t } = useTranslation();

  return (
    <FormDrawer
      title={type ? t(`activities.types.${type}.label`) : ""}
      open={open}
      onOpenChange={onOpenChange}
    >
      {type && (
        <NewActivityForm key={type} applicationId={applicationId} type={type} onSaved={onSaved} />
      )}
    </FormDrawer>
  );
}

interface NewActivityFormProps {
  applicationId: string;
  type: ActivityType;
  onSaved: (activity: Activity) => void;
}

function NewActivityForm({ applicationId, type, onSaved }: NewActivityFormProps) {
  const { t } = useTranslation();
  const add = useAddActivity(applicationId);
  const showSuccess = useSuccessToast();

  return (
    <ActivityForm
      type={type}
      save={add}
      onSaved={(activity) => {
        onSaved(activity);
        showSuccess(t("activities.toast.added"));
      }}
      submit={{ label: t("activities.form.add"), icon: IconPlus }}
    />
  );
}
