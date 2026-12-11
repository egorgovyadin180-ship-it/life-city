using UnityEngine;

public sealed class DayNightCycle : MonoBehaviour
{
    public Light sun;
    public float cycleSeconds = 240f;
    float timeOfDay = .32f;
    void Update()
    {
        if (Input.GetKeyDown(KeyCode.N)) timeOfDay = timeOfDay < .5f ? .78f : .32f;
        timeOfDay = (timeOfDay + Time.deltaTime / cycleSeconds) % 1f;
        float angle = timeOfDay * 360f - 90f;
        if (sun) { sun.transform.rotation = Quaternion.Euler(angle, 35f, 0); sun.intensity = Mathf.Clamp01(Mathf.Sin(timeOfDay * Mathf.PI * 2f) * 1.5f + .15f) * 1.2f; }
        RenderSettings.ambientLight = Color.Lerp(new Color(.035f,.045f,.09f), new Color(.55f,.58f,.62f), Mathf.Clamp01(Mathf.Sin(timeOfDay * Mathf.PI * 2f) * 1.4f + .2f));
        RenderSettings.fogColor = Color.Lerp(new Color(.025f,.035f,.07f), new Color(.58f,.68f,.72f), Mathf.Clamp01(Mathf.Sin(timeOfDay * Mathf.PI * 2f) + .25f));
    }
}
