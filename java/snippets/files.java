import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;

public class Main {
    public static void main(String[] args) throws IOException {  // may fail
        Path file = Path.of("notes.txt");

        Files.writeString(file, "first\nsecond\n");     // erases the old one
        Files.writeString(file, "third\n", StandardOpenOption.APPEND);

        for (String line : Files.readAllLines(file)) {  // without the \n
            System.out.println(line);
        }
        System.out.println(Files.readString(file).length());

        try {
            Files.readString(Path.of("missing.txt"));
        } catch (NoSuchFileException e) {
            System.out.println("no file " + e.getMessage());
        }
    }
}
