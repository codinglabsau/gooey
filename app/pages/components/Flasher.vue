<script setup lang="ts">
/* eslint-disable no-useless-escape */
import { ref } from "vue"
import { useRoute } from "vue-router"
import { Hammer } from "lucide-vue-next"
import { useColorMode } from "@vueuse/core"
import { Flasher, useFlasher, type FlashToast } from "@/components/flasher"
import { Button } from "@/components/button"
import { CodeBlock, ComponentHeading, ComponentProps, ComposableSection } from "@app/components"
import { type ComponentProp, type ComposableMethod } from "@app/types/globals"

const { info, success, warning, error, flash } = useFlasher()

const mode = useColorMode()

// Seed notification props from the URL query so a Flasher can mount with a
// value already present — the server-driven (e.g. Inertia flash) case, and the
// path exercised by the mount-time e2e tests.
const route = useRoute()

const flasherProps = ref<{
  theme: string
  info?: string
  success?: string
  warning?: string
  errors?: Record<string, string>
  objectFormat?: "key" | "value" | "both"
  toasts?: FlashToast[]
}>({
  theme: mode.value === "auto" ? "system" : mode.value,
  info: route.query.info as string | undefined,
  success: route.query.success as string | undefined,
  warning: route.query.warning as string | undefined,
  errors:
    route.query.errors === "null"
      ? null
      : route.query.errors
        ? { firstname: "firstname is required" }
        : undefined,
})

// Server data as it arrives: a titled toast, and one with a type the Flasher doesn't know.
function flashServerToasts() {
  flasherProps.value.toasts = [
    {
      id: "profile",
      type: "success",
      title: "Profile saved",
      description: "Your changes are live.",
    },
    { type: "notice" as FlashToast["type"], description: "Loose server toast" },
  ]
}

const composableMethods: ComposableMethod[] = [
  {
    name: "info",
    signature: "(message: string, data?: ExternalToast)",
    description: "Displays an info notification with the given message.",
  },
  {
    name: "success",
    signature: "(message: string, data?: ExternalToast)",
    description: "Displays a success notification with the given message.",
  },
  {
    name: "warning",
    signature: "(message: string, data?: ExternalToast)",
    description: "Displays a warning notification with the given message.",
  },
  {
    name: "error",
    signature: "(errors: ErrorBag, objectFormat?: ObjectFormat, data?: ExternalToast)",
    description: "Displays an error notification from a validation error bag.",
  },
  {
    name: "flash",
    signature: "(heading: string, options?: ExternalToast)",
    description: "Displays a generic notification with a custom heading.",
  },
]

const componentProps: ComponentProp[] = [
  {
    name: "info",
    type: "string",
    description: "Info message to display",
  },
  {
    name: "success",
    type: "string",
    description: "Success message to display",
  },
  {
    name: "warning",
    type: "string",
    description: "Warning message to display",
  },
  {
    name: "errors",
    type: "ErrorBag",
    description: "Object containing error messages (Record<string, string>)",
  },
  {
    name: "objectFormat",
    type: "string",
    default: "value",
    description: 'How to format error objects: "value" (default), "key", or "both"',
  },
  {
    name: "toasts",
    type: "FlashToast[]",
    description:
      "Server-shaped toasts: { id?, type?, title?, description?, duration? }. Each new array fires; a toast with an id shows once per id. With Inertia v3, use InertiaFlasher instead.",
  },
  {
    name: "theme",
    type: "string",
    default: "light",
    description: "'light', 'dark' or 'system'",
  },
]

const propsCode = `<script setup lang="ts">
import { ref } from 'vue'
import { Flasher } from '@codinglabsau/gooey'

const flasherProps = ref({ theme: 'system' })
<\/script>

<template>
  <Flasher v-bind="flasherProps" />

  <button @click="flasherProps.info = 'Info!'">Info</button>
  <button @click="flasherProps.success = 'Success!'">Success</button>
</template>`

const composableCode = `<script setup lang="ts">
import { Flasher, useFlasher } from '@codinglabsau/gooey'

const { info, success, warning, error } = useFlasher()
<\/script>

<template>
  <Flasher />

  <button @click="info('Info notification')">Info</button>
  <button @click="success('Success!')">Success</button>
  <button @click="error({ email: 'required' })">Errors</button>
</template>`
</script>

<template>
  <Flasher v-bind="flasherProps" />

  <div class="space-y-8">
    <section>
      <ComponentHeading>Description</ComponentHeading>

      <p>
        Flasher is a standalone notification component built on top of
        <strong>vue-sonner</strong>. It provides a simple API for displaying info, success, warning,
        and error notifications without modifying the underlying Sonner or Toast components.
      </p>

      <p class="mt-2">Use Flasher when you need:</p>

      <ul class="mt-2 list-disc pl-6">
        <li>Pre-styled info/success/warning/error notification types</li>

        <li>Error bag support for form validation errors</li>

        <li>Both prop-based and composable-based APIs</li>
      </ul>
    </section>

    <section>
      <ComponentHeading>Via Props</ComponentHeading>

      <p class="mb-4">
        Pass notification props directly to the Flasher component. Useful for server-driven
        notifications (e.g., Inertia flash messages).
      </p>

      <div class="flex flex-wrap gap-2">
        <Button
          variant="outline"
          data-cy="prop-info"
          @click="flasherProps.info = 'This is an info notification'"
        >
          Info
        </Button>

        <Button
          variant="outline"
          data-cy="prop-success"
          @click="flasherProps.success = 'This is a success notification'"
        >
          Success
        </Button>

        <Button
          variant="outline"
          data-cy="prop-warning"
          @click="flasherProps.warning = 'This is a warning notification'"
        >
          Warning
        </Button>

        <Button
          variant="outline"
          data-cy="prop-errors"
          @click="
            () => {
              flasherProps.objectFormat = 'value'
              flasherProps.errors = {
                firstname: 'firstname is required',
                surname: 'surname is required',
              }
            }
          "
        >
          Errors
        </Button>

        <Button
          variant="outline"
          data-cy="prop-errors-key"
          @click="
            () => {
              flasherProps.objectFormat = 'key'
              flasherProps.errors = {
                firstname: 'firstname is required',
                surname: 'surname is required',
              }
            }
          "
        >
          Errors (keys only)
        </Button>

        <Button
          variant="outline"
          data-cy="prop-errors-both"
          @click="
            () => {
              flasherProps.objectFormat = 'both'
              flasherProps.errors = {
                firstname: 'firstname is required',
                surname: 'surname is required',
              }
            }
          "
        >
          Errors (keys + values)
        </Button>

        <Button variant="outline" data-cy="prop-toasts" @click="flashServerToasts">
          Server toasts
        </Button>
      </div>

      <CodeBlock class="mt-4" lang="vue" :code="propsCode" />
    </section>

    <section>
      <ComponentHeading>Via Composable</ComponentHeading>

      <p class="mb-4">
        Use the <code>useFlasher()</code> composable for programmatic notifications.
      </p>

      <div class="flex flex-wrap gap-2">
        <Button variant="outline" data-cy="info" @click="info('This is an info notification')">
          Info
        </Button>

        <Button
          variant="outline"
          data-cy="success"
          @click="success('This is a success notification')"
        >
          Success
        </Button>

        <Button
          variant="outline"
          data-cy="warning"
          @click="warning('This is a warning notification')"
        >
          Warning
        </Button>

        <Button
          variant="outline"
          data-cy="errors"
          @click="
            () => {
              error({
                firstname: 'firstname is required',
                surname: 'surname is required',
              })
            }
          "
        >
          Errors
        </Button>

        <Button
          variant="outline"
          data-cy="errors-key"
          @click="
            () => {
              error(
                {
                  firstname: 'firstname is required',
                  surname: 'surname is required',
                },
                'key',
              )
            }
          "
        >
          Errors (keys only)
        </Button>

        <Button
          variant="outline"
          data-cy="errors-both"
          @click="
            () => {
              error(
                {
                  firstname: 'firstname is required',
                  surname: 'surname is required',
                },
                'both',
              )
            }
          "
        >
          Errors (keys + values)
        </Button>

        <Button
          variant="outline"
          data-cy="flash-custom"
          @click="
            () => {
              flash('Custom Flash', {
                icon: Hammer,
                classes: {
                  icon: 'text-muted',
                },
                description: 'This flash uses more of the available sonner api',
                position: 'bottom-center',
                action: {
                  label: 'Confirm',
                  onClick: () => console.log('Confirmed!'),
                },
              })
            }
          "
        >
          Flash (custom)
        </Button>
      </div>

      <CodeBlock class="mt-4" lang="vue" :code="composableCode" />
    </section>

    <ComposableSection :methods="composableMethods">
      <p class="mb-4">
        The entire
        <a
          href="https://github.com/xiaoluoboding/vue-sonner/blob/4f6e3038981d7c748048913f259470fefa204b7a/src/packages/types.ts#L71"
          target="_blank"
          class="underline"
        >
          Sonner API options
        </a>
        are available through the
        <span class="bg-muted px-1 py-0.5 font-mono">data</span> argument.
      </p>
    </ComposableSection>

    <ComponentProps :props="componentProps" :meta="$route.meta" />
  </div>
</template>
