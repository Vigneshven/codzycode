export function Header() {
  return (
    <box justifyContent="center" alignItems="center">
      <box
        flexDirection="row"
        justifyContent="center"
        alignItems="center"
        gap={0.5}
      >
        <ascii-font text="Codzy" font="tiny" color="green" />
        <ascii-font text="Code" font="tiny" color="gray" />
      </box>
    </box>
  );
}
