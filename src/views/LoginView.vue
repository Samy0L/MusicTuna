<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import PageHeader from '../components/PageHeader.vue'
import { useAuth } from '../composables/useAuth.js'
import { useSongs } from '../composables/useSongs.js'
import { initials, MIN_PASSWORD_LENGTH, safeRedirect } from '../lib/auth.js'
import { isOwnSong, songStatus } from '../lib/songs.js'

const route = useRoute()
const router = useRouter()
const { currentUser, isAdmin, login, register, logout } = useAuth()
const { songs } = useSongs()

const mode = ref('intra')
const modes = ref([
  { value: 'intra', label: 'Intră în cont' },
  { value: 'cont-nou', label: 'Cont nou' },
])
const name = ref('')
const email = ref('')
const password = ref('')
const errors = ref([])

// ?inapoi=/cantari/nou: pagina la care revii după login. Acceptăm doar adrese din aplicație.
function redirect() {
  return safeRedirect(route.query.inapoi)
}

function isNew() {
  return mode.value === 'cont-nou'
}

// Erorile vechi nu mai au sens după ce schimbi între „Intră în cont” și „Cont nou”.
function clearErrors() {
  errors.value = []
}

// Un utilizator conectat ajunge aici cu ?inapoi= doar dacă a cerut o pagină de admin.
function needsAdmin() {
  return redirect() !== null && redirect().startsWith('/admin')
}

// Cântările utilizatorului conectat, pe statusuri, pentru profil.
function myCounts() {
  const counts = { approved: 0, pending: 0, rejected: 0 }
  for (const song of songs()) {
    if (isOwnSong(song, currentUser())) counts[songStatus(song)]++
  }
  return counts
}

function submit() {
  const fields = { name: name.value, email: email.value, password: password.value }
  errors.value = isNew() ? register(fields) : login(fields)
  if (errors.value.length) return
  password.value = ''
  if (redirect()) router.replace(redirect())
  else router.replace(isAdmin() ? '/admin' : '/cantari')
}

function signOut() {
  logout()
  router.push({ name: 'cantari' })
}
</script>

<template>
  <PageHeader
    :title="currentUser() ? 'Cont' : 'Autentificare'"
    :subtitle="currentUser() ? '' : 'Contul e opțional: acordorul, metronomul și cântările publicate merg și fără cont.'"
  />

  <div class="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-16">
    <!-- Conectat: profilul și deconectarea. -->
    <section
      v-if="currentUser()"
      class="min-w-0 space-y-6"
      aria-label="Profil"
    >
      <p
        v-if="needsAdmin() && !isAdmin()"
        role="alert"
        class="notice border-warn/40 bg-warn/8 text-warn"
      >
        Pagina cerută e doar pentru admin.
      </p>
      <div class="flex items-center gap-4">
        <span
          class="grid size-12 shrink-0 place-items-center rounded-full bg-elevated text-base font-semibold text-accent"
          aria-hidden="true"
        >{{ initials(currentUser().name) }}</span>
        <div class="min-w-0">
          <p class="text-[13px] text-muted">
            Conectat ca
          </p>
          <p class="truncate text-lg font-semibold">
            {{ currentUser().name }}
          </p>
          <p class="truncate text-sm text-muted">
            {{ currentUser().email }} ({{ isAdmin() ? 'admin' : 'utilizator' }})
          </p>
        </div>
      </div>

      <p
        v-if="isAdmin()"
        class="text-sm text-muted"
      >
        Cântările adăugate de tine se publică direct. Pe cele trimise de utilizatori le aprobi în ecranul Aprobări.
      </p>
      <dl
        v-else
        class="grid grid-cols-3 divide-x divide-line border-y border-line"
      >
        <div class="px-3 py-3 first:pl-0">
          <dt class="text-xs text-muted">
            Publicate
          </dt>
          <dd class="mt-0.5 text-xl font-semibold tabular-nums">
            {{ myCounts().approved }}
          </dd>
        </div>
        <div class="px-3 py-3">
          <dt class="text-xs text-muted">
            În așteptare
          </dt>
          <dd
            class="mt-0.5 text-xl font-semibold tabular-nums"
            :class="myCounts().pending ? 'text-warn' : ''"
          >
            {{ myCounts().pending }}
          </dd>
        </div>
        <div class="px-3 py-3">
          <dt class="text-xs text-muted">
            Respinse
          </dt>
          <dd
            class="mt-0.5 text-xl font-semibold tabular-nums"
            :class="myCounts().rejected ? 'text-danger' : ''"
          >
            {{ myCounts().rejected }}
          </dd>
        </div>
      </dl>

      <div class="flex flex-wrap gap-2">
        <RouterLink
          :to="isAdmin() ? '/admin' : '/cantari/nou'"
          class="btn-primary"
        >
          <AppIcon
            :name="isAdmin() ? 'shield' : 'plus'"
            :size="16"
          />
          {{ isAdmin() ? 'Deschide aprobările' : 'Cântare nouă' }}
        </RouterLink>
        <button
          type="button"
          class="btn-secondary"
          @click="signOut"
        >
          <AppIcon
            name="logout"
            :size="16"
          />
          Deconectare
        </button>
      </div>
    </section>

    <!-- Vizitator: intrare în cont sau cont nou. -->
    <form
      v-else
      class="min-w-0 space-y-5"
      novalidate
      @submit.prevent="submit"
    >
      <p
        v-if="redirect()"
        class="notice border-line-strong text-ink"
      >
        Intră în cont ca să continui.
      </p>
      <ChipGroup
        v-model="mode"
        :options="modes"
        label="Alege între intrare în cont și cont nou"
        stretch
        @update:model-value="clearErrors"
      />

      <label
        v-if="isNew()"
        class="block"
      >
        <span class="label">Nume</span>
        <input
          v-model="name"
          type="text"
          maxlength="40"
          autocomplete="name"
          class="field"
          placeholder="Ex.: Ana Popescu"
        >
      </label>
      <label class="block">
        <span class="label">Email</span>
        <input
          v-model="email"
          type="email"
          autocomplete="email"
          class="field"
          placeholder="nume@exemplu.ro"
        >
      </label>
      <label class="block">
        <span class="label">Parolă</span>
        <input
          v-model="password"
          type="password"
          :autocomplete="isNew() ? 'new-password' : 'current-password'"
          class="field"
          :placeholder="isNew() ? `Cel puțin ${MIN_PASSWORD_LENGTH} caractere` : ''"
        >
        <span
          v-if="isNew()"
          class="mt-1.5 block text-xs text-muted"
        >
          Parola se păstrează necriptată în acest browser. Nu folosi o parolă pe care o ai și în alt cont.
        </span>
      </label>

      <ul
        v-if="errors.length"
        role="alert"
        class="notice space-y-1 border-danger/40 bg-danger/8 text-danger"
      >
        <li
          v-for="message in errors"
          :key="message"
        >
          {{ message }}
        </li>
      </ul>

      <button
        type="submit"
        class="btn-primary w-full"
      >
        {{ isNew() ? 'Creează contul' : 'Intră în cont' }}
      </button>
      <p class="text-center text-sm text-muted">
        Sau
        <RouterLink
          to="/cantari"
          class="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          continuă fără cont
        </RouterLink>
      </p>
    </form>

    <section
      class="min-w-0 border-t border-line pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
      aria-labelledby="roles-title"
    >
      <h2
        id="roles-title"
        class="text-sm font-semibold"
      >
        Ce poți face
      </h2>
      <dl class="mt-4 space-y-4 text-sm">
        <div>
          <dt class="font-semibold">
            Fără cont
          </dt>
          <dd class="mt-0.5 text-muted">
            Acordor, metronom, cântările publicate, favorite și transpunere.
          </dd>
        </div>
        <div>
          <dt class="font-semibold">
            Utilizator
          </dt>
          <dd class="mt-0.5 text-muted">
            Adaugi cântări. Le vezi imediat tu; ceilalți le văd după aprobarea adminului.
          </dd>
        </div>
        <div>
          <dt class="font-semibold">
            Admin
          </dt>
          <dd class="mt-0.5 text-muted">
            Aprobă sau respinge cântările trimise. Cântările lui se publică direct.
          </dd>
        </div>
      </dl>
      <p class="mt-6 max-w-md border-t border-line pt-4 text-xs text-muted">
        Conturile se păstrează doar în acest browser (localStorage). Nu există server, deci contul nu se sincronizează pe alt dispozitiv.
      </p>
    </section>
  </div>
</template>
