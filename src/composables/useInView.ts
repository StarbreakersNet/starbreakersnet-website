import { onBeforeUnmount, onMounted, ref, type ShallowRef } from "vue";

/** Vrai tant que l'élément est à l'écran */
export function useInView(element: Readonly<ShallowRef<Element | null>>) {
  const isInView = ref(false);

  const observer = new IntersectionObserver(entries => {
    isInView.value = entries[entries.length - 1]?.isIntersecting ?? false;
  });

  onMounted(() => {
    if (element.value) {
      observer.observe(element.value);
    }
  });
  onBeforeUnmount(() => observer.disconnect());

  return isInView;
}
